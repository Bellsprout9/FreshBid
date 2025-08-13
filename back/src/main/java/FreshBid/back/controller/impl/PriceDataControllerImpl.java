package FreshBid.back.controller.impl;

import FreshBid.back.controller.PriceDataController;
import FreshBid.back.dto.common.CommonResponse;
import FreshBid.back.dto.price.PriceChartResponseDto;
import FreshBid.back.dto.price.PriceDataRequestDto;
import FreshBid.back.service.PriceDataService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Slf4j
@RestController
@RequiredArgsConstructor
public class PriceDataControllerImpl implements PriceDataController {

    private final PriceDataService priceDataService;

    @Override
    public ResponseEntity<CommonResponse<PriceChartResponseDto>> getPriceChartData(Long categoryId, String grade) {
        log.info("가격 차트 데이터 조회 요청 - 카테고리ID: {}, 등급: {}", categoryId, grade);

        PriceChartResponseDto chartData = priceDataService.getPriceChartData(categoryId, grade);

        CommonResponse<PriceChartResponseDto> response = CommonResponse.<PriceChartResponseDto>builder()
                .success(true)
                .message("가격 차트 데이터 조회에 성공했습니다.")
                .data(chartData)
                .build();

        return ResponseEntity.ok(response);
    }

    @Override
    public ResponseEntity<CommonResponse<List<PriceDataRequestDto>>> getAvailableCategories() {
        log.info("사용 가능한 카테고리 목록 조회 요청");

        List<PriceDataRequestDto> categories = priceDataService.getAvailableCategories();

        CommonResponse<List<PriceDataRequestDto>> response = CommonResponse.<List<PriceDataRequestDto>>builder()
                .success(true)
                .message("카테고리 목록 조회에 성공했습니다.")
                .data(categories)
                .build();

        return ResponseEntity.ok(response);
    }

    @Override
    public ResponseEntity<CommonResponse<List<PriceDataRequestDto>>> getSuperCategories() {
        log.info("상위 카테고리 목록 조회 요청");

        List<PriceDataRequestDto> categories = priceDataService.getSuperCategories();

        CommonResponse<List<PriceDataRequestDto>> response = CommonResponse.<List<PriceDataRequestDto>>builder()
                .success(true)
                .message("상위 카테고리 목록 조회에 성공했습니다.")
                .data(categories)
                .build();

        return ResponseEntity.ok(response);
    }

    @Override
    public ResponseEntity<CommonResponse<List<PriceDataRequestDto>>> getSubCategories(Long superCategoryId) {
        log.info("하위 카테고리 목록 조회 요청 - 상위 카테고리ID: {}", superCategoryId);

        List<PriceDataRequestDto> categories = priceDataService.getSubCategories(superCategoryId);

        CommonResponse<List<PriceDataRequestDto>> response = CommonResponse.<List<PriceDataRequestDto>>builder()
                .success(true)
                .message("하위 카테고리 목록 조회에 성공했습니다.")
                .data(categories)
                .build();

        return ResponseEntity.ok(response);
    }

    @Override
    public ResponseEntity<CommonResponse<List<String>>> getAvailableGrades(Long categoryId) {
        log.info("사용 가능한 등급 목록 조회 요청 - 카테고리ID: {}", categoryId);

        List<String> grades = priceDataService.getAvailableGrades(categoryId);

        CommonResponse<List<String>> response = CommonResponse.<List<String>>builder()
                .success(true)
                .message("사용 가능한 등급 목록 조회에 성공했습니다.")
                .data(grades)
                .build();

        return ResponseEntity.ok(response);
    }
}
