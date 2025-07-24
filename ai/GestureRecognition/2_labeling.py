# 2_labeling_final.py
# 좌우 반전(Horizontal Flip) 데이터 증강 기능이 추가된 최종 라벨링 스크립트

import cv2
import os
import json
import mediapipe as mp
import numpy as np
from pathlib import Path
import yaml
import logging
from collections import defaultdict

# 로깅 설정
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class FinalAuctionHandLabeler:
    def __init__(self, raw_images_dir="./dataset/auction_hands",
                 output_dir="./dataset/yolo_auction_dataset"):
        """
        경매 손동작을 위한 최종 라벨링 시스템 (데이터 증강 포함)
        """
        self.raw_images_dir = Path(raw_images_dir)
        self.output_dir = Path(output_dir)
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
        logger.info("최종 라벨링 시스템 초기화 완료 (좌우 반전 증강 활성화)")

    def setup_yolo_structure(self):
        """YOLO 데이터셋 폴더 구조 생성"""
        for split in ["train", "val", "test"]:
            (self.output_dir / "images" / split).mkdir(parents=True, exist_ok=True)
            (self.output_dir / "labels" / split).mkdir(parents=True, exist_ok=True)

    def detect_hand(self, image):
        """이미지에서 손을 감지하고 바운딩 박스를 반환합니다."""
        if image is None: return None
        
        height, width, _ = image.shape
        results = self.hands.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        
        if not results.multi_hand_landmarks: return None
            
        hand_landmarks = results.multi_hand_landmarks[0]
        x_coords = [lm.x * width for lm in hand_landmarks.landmark]
        y_coords = [lm.y * height for lm in hand_landmarks.landmark]
        
        x_min, x_max = min(x_coords), max(x_coords)
        y_min, y_max = min(y_coords), max(y_coords)

        # 품질 검사
        is_valid = self._check_quality(x_min, x_max, y_min, y_max, width, height)
        if not is_valid:
            return None

        # YOLO 형식으로 변환
        x_center = (x_min + x_max) / 2.0 / width
        y_center = (y_min + y_max) / 2.0 / height
        bbox_width = (x_max - x_min) / width
        bbox_height = (y_max - y_min) / height
        
        return [x_center, y_center, bbox_width, bbox_height]
    
    def _check_quality(self, x_min, x_max, y_min, y_max, width, height):
        """간소화된 품질 검사"""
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

    def process_collected_data(self):
        """수집된 데이터를 처리하고 좌우 반전 증강을 적용하여 라벨링합니다."""
        logger.info("데이터 처리 및 자동 라벨링(증강 포함) 시작...")
        
        all_data = []
        for class_name, class_id in self.class_names.items():
            class_dir = self.raw_images_dir / class_name
            if not class_dir.exists(): continue
            
            logger.info(f"처리 중: {class_name}")
            image_files = list(class_dir.glob("*.jpg")) + list(class_dir.glob("*.png"))

            for img_path in image_files:
                image = cv2.imread(str(img_path))
                if image is None: continue

                # --- 1. 원본 이미지 처리 ---
                bbox_yolo = self.detect_hand(image)
                if bbox_yolo:
                    all_data.append({'image': image, 'bbox_yolo': bbox_yolo, 'class_id': class_id, 'class_name': class_name, 'is_flipped': False})
                
                # --- 2. 좌우 반전 이미지 처리 (데이터 증강) ---
                flipped_image = cv2.flip(image, 1)
                flipped_bbox_yolo = self.detect_hand(flipped_image)
                if flipped_bbox_yolo:
                    # ✨ 핵심: 반전된 이미지의 바운딩 박스 x좌표를 변환
                    flipped_bbox_yolo[0] = 1.0 - flipped_bbox_yolo[0]
                    all_data.append({'image': flipped_image, 'bbox_yolo': flipped_bbox_yolo, 'class_id': class_id, 'class_name': class_name, 'is_flipped': True})

        logger.info(f"총 {len(all_data)}개 이미지(증강 포함) 처리 완료")
        self.split_and_save_data(all_data)
        self.create_dataset_yaml()
        logger.info("모든 라벨링 및 데이터셋 생성 완료!")

    def split_and_save_data(self, all_data, train_ratio=0.7, val_ratio=0.2):
        """데이터를 분할하고 YOLO 형식으로 저장합니다."""
        logger.info("데이터 분할 및 저장 시작...")
        
        # 클래스별로 데이터 분할
        grouped_data = defaultdict(list)
        for item in all_data:
            grouped_data[item['class_name']].append(item)
            
        splits = {'train': [], 'val': [], 'test': []}
        for class_name, items in grouped_data.items():
            np.random.shuffle(items)
            n_total = len(items)
            n_train = int(n_total * train_ratio)
            n_val = int(n_total * val_ratio)
            
            splits['train'].extend(items[:n_train])
            splits['val'].extend(items[n_train:n_train + n_val])
            splits['test'].extend(items[n_train + n_val:])

        # 각 분할 데이터를 파일로 저장
        for split_name, split_data in splits.items():
            logger.info(f"{split_name} 데이터 저장 중... ({len(split_data)}개)")
            for i, item in enumerate(split_data):
                # ✨ 핵심: 반전된 파일 이름에 '_flip' 접미사 추가
                suffix = "_flip" if item['is_flipped'] else ""
                img_filename = f"{item['class_name']}_{split_name}_{i:04d}{suffix}.jpg"
                label_filename = f"{item['class_name']}_{split_name}_{i:04d}{suffix}.txt"

                img_save_path = self.output_dir / "images" / split_name / img_filename
                label_save_path = self.output_dir / "labels" / split_name / label_filename
                
                cv2.imwrite(str(img_save_path), item['image'])
                with open(label_save_path, 'w') as f:
                    bbox = item['bbox_yolo']
                    f.write(f"{item['class_id']} {bbox[0]:.6f} {bbox[1]:.6f} {bbox[2]:.6f} {bbox[3]:.6f}\n")

    def create_dataset_yaml(self):
        """YOLO 데이터셋을 위한 dataset.yaml 파일을 생성합니다."""
        yaml_content = {
            'path': str(self.output_dir.absolute()),
            'train': 'images/train', 'val': 'images/val', 'test': 'images/test',
            'nc': len(self.class_names),
            'names': {v: k for k, v in self.class_names.items()}
        }
        yaml_path = self.output_dir / "dataset.yaml"
        with open(yaml_path, 'w', encoding='utf-8') as f:
            yaml.dump(yaml_content, f, default_flow_style=False, allow_unicode=True)
        logger.info(f"데이터셋 YAML 파일 생성 완료: {yaml_path}")

def main():
    labeler = FinalAuctionHandLabeler(
        raw_images_dir="./dataset/auction_hands",
        output_dir="./dataset/yolo_auction_dataset"
    )
    labeler.process_collected_data()

if __name__ == "__main__":
    main()
