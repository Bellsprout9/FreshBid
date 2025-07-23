import cv2
import mediapipe as mp
import numpy as np
from pathlib import Path
import yaml
from collections import defaultdict
from tqdm import tqdm
import random
import sys  # ✨ 1. sys 모듈 임포트

class FinalAuctionHandLabeler:
    def __init__(self, raw_images_dir="./dataset/auction_hands",
                 output_dir="./dataset/yolo_auction_dataset",
                 test_images_dir="./dataset/testset"):
        tqdm.write("라벨링 시스템 초기화 시작...")
        self.raw_images_dir = Path(raw_images_dir)
        self.output_dir = Path(output_dir)
        self.test_images_dir = Path(test_images_dir)
        self.setup_yolo_structure()

        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=True, max_num_hands=1,
            min_detection_confidence=0.85, model_complexity=1
        )
        self.class_names = {
            "one": 0, "two": 1, "three": 2, "four": 3, "five": 4,
            "six": 5, "seven": 6, "eight": 7, "nine": 8, "ten": 9
        }
        self.quality_thresholds = {
            'min_hand_area': 3000, 'max_hand_area': 100000,
            'aspect_ratio_range': (0.5, 2.5), 'edge_distance': 10
        }
        tqdm.write("최종 라벨링 시스템 초기화 완료")

    def setup_yolo_structure(self):
        for split in ["train", "val", "test"]:
            (self.output_dir / "images" / split).mkdir(parents=True, exist_ok=True)
            (self.output_dir / "labels" / split).mkdir(parents=True, exist_ok=True)

    def detect_hand(self, image):
        if image is None: return None
        height, width, _ = image.shape
        results = self.hands.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        if not results.multi_hand_landmarks: return None
        hand_landmarks = results.multi_hand_landmarks[0]
        x_coords = [lm.x * width for lm in hand_landmarks.landmark]
        y_coords = [lm.y * height for lm in hand_landmarks.landmark]
        x_min, x_max = min(x_coords), max(x_coords)
        y_min, y_max = min(y_coords), max(y_coords)
        if not self._check_quality(x_min, x_max, y_min, y_max, width, height):
            return None
        x_center = (x_min + x_max) / 2.0 / width
        y_center = (y_min + y_max) / 2.0 / height
        bbox_width = (x_max - x_min) / width
        bbox_height = (y_max - y_min) / height
        return [x_center, y_center, bbox_width, bbox_height]
    
    def _check_quality(self, x_min, x_max, y_min, y_max, width, height):
        area = (x_max - x_min) * (y_max - y_min)
        if not (self.quality_thresholds['min_hand_area'] < area < self.quality_thresholds['max_hand_area']):
            return False
        ratio = (x_max - x_min) / (y_max - y_min) if (y_max - y_min) > 0 else 0
        min_r, max_r = self.quality_thresholds['aspect_ratio_range']
        if not (min_r < ratio < max_r):
            return False
        edge = self.quality_thresholds['edge_distance']
        if (x_min < edge or y_min < edge or x_max > width - edge or y_max > height - edge):
            return False
        return True

    def run_processing_memory_safe(self, train_ratio=0.9):
        tqdm.write("메모리 효율적인 데이터 처리 파이프라인 시작...")
        
        all_files_by_class = defaultdict(list)
        for class_name in self.class_names.keys():
            class_dir = self.raw_images_dir / class_name
            if not class_dir.exists(): continue
            files = list(class_dir.glob("*.jpg")) + list(class_dir.glob("*.png"))
            all_files_by_class[class_name] = files

        split_paths = {'train': [], 'val': []}
        for class_name, files in all_files_by_class.items():
            random.shuffle(files)
            n_total = len(files)
            n_train = int(n_total * train_ratio)
            split_paths['train'].extend([(path, class_name) for path in files[:n_train]])
            split_paths['val'].extend([(path, class_name) for path in files[n_train:]])
            
        for split_name, path_infos in split_paths.items():
            self._process_and_save_split(path_infos, split_name)

        tqdm.write("테스트 데이터 처리 시작...")
        if self.test_images_dir.exists() and any(self.test_images_dir.iterdir()):
            test_path_infos = []
            for class_name in self.class_names.keys():
                class_dir = self.test_images_dir / class_name
                if not class_dir.exists(): continue
                files = list(class_dir.glob("*.jpg")) + list(class_dir.glob("*.png"))
                test_path_infos.extend([(path, class_name) for path in files])
            
            self._process_and_save_split(test_path_infos, 'test')
        else:
            tqdm.write(f"경고: 테스트 디렉토리가 비어있거나 존재하지 않습니다: {self.test_images_dir}")

        self.create_dataset_yaml()
        tqdm.write("\n🎉 모든 라벨링 및 데이터셋 생성이 성공적으로 완료되었습니다! 🎉")

    def _process_and_save_split(self, path_infos, split_name):
        tqdm.write(f"'{split_name}' 데이터 처리 및 저장 시작... (총 {len(path_infos)}개 원본 이미지)")
        
        file_counter = 0
        # ✨ 2. tqdm의 출력 대상을 sys.stdout으로 명시하여 안정성 확보
        for img_path, class_name in tqdm(path_infos, desc=f"Processing {split_name}", file=sys.stdout):
            # ✨ 4. 개별 파일 처리 시 발생하는 모든 오류를 잡아내고 계속 진행
            try:
                image = cv2.imread(str(img_path))
                if image is None:
                    tqdm.write(f"\n[경고] 이미지를 읽을 수 없어 건너뜁니다: {img_path}")
                    continue

                bbox_yolo = self.detect_hand(image)
                if bbox_yolo:
                    self._save_single_item(image, bbox_yolo, class_name, file_counter, split_name, is_flipped=False)
                    file_counter += 1
                
                flipped_image = cv2.flip(image, 1)
                flipped_bbox_yolo = self.detect_hand(flipped_image)
                if flipped_bbox_yolo:
                    flipped_bbox_yolo[0] = 1.0 - flipped_bbox_yolo[0]
                    self._save_single_item(flipped_image, flipped_bbox_yolo, class_name, file_counter, split_name, is_flipped=True)
                    file_counter += 1
            except Exception as e:
                tqdm.write(f"\n[오류] 파일 처리 중 문제 발생: {img_path}. 오류: {e}")
                continue

    def _save_single_item(self, image, bbox, class_name, index, split_name, is_flipped):
        class_id = self.class_names[class_name]
        suffix = "_flip" if is_flipped else ""
        
        img_filename = f"{class_name}_{split_name}_{index:05d}{suffix}.jpg"
        label_filename = f"{class_name}_{split_name}_{index:05d}{suffix}.txt"

        img_save_path = self.output_dir / "images" / split_name / img_filename
        label_save_path = self.output_dir / "labels" / split_name / label_filename
        
        cv2.imwrite(str(img_save_path), image)
        with open(label_save_path, 'w') as f:
            f.write(f"{class_id} {bbox[0]:.6f} {bbox[1]:.6f} {bbox[2]:.6f} {bbox[3]:.6f}\n")

    def create_dataset_yaml(self):
        yaml_content = {
            'path': str(self.output_dir.absolute()),
            'train': 'images/train', 'val': 'images/val', 'test': 'images/test',
            'nc': len(self.class_names),
            'names': {v: k for k, v in self.class_names.items()}
        }
        yaml_path = self.output_dir / "dataset.yaml"
        with open(yaml_path, 'w', encoding='utf-8') as f:
            yaml.dump(yaml_content, f, default_flow_style=False, allow_unicode=True)
        tqdm.write(f"데이터셋 YAML 파일 생성 완료: {yaml_path}")

def main():
    try:
        labeler = FinalAuctionHandLabeler(
            raw_images_dir="./dataset/auction_hands",
            output_dir="./dataset/yolo_auction_dataset",
            test_images_dir="./dataset/testset"
        )
        labeler.run_processing_memory_safe()
    except Exception as e:
        tqdm.write(f"\n[치명적 오류] 스크립트 실행 중 다음 오류가 발생했습니다: {e}")

if __name__ == "__main__":
    main()
