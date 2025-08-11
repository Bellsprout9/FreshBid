package FreshBid.back.service.impl;

import FreshBid.back.dto.user.FreshBidUserDetails;
import FreshBid.back.service.FileStorageService;
import io.minio.*;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Slf4j
@RequiredArgsConstructor
@Service
public class FileStorageServiceImpl implements FileStorageService {

    private final MinioClient minioClient;

    @Override
    public String uploadImage(MultipartFile file, String bucket) {
        String fileName = "";
        try {
            // 1. 버킷 존재 여부 확인, 없으면 생성
            boolean isExist = minioClient.bucketExists(BucketExistsArgs.builder()
                    .bucket(bucket)
                    .build());

            if (!isExist) {
                minioClient.makeBucket(MakeBucketArgs.builder()
                        .bucket(bucket)
                        .build());

                //새로운 bucket public-read 정책 설정 -> 아직 안됨...
                String bucketPolicy = "{\n" +
                        "    \"Statement\": [\n" +
                        "        {\n" +
                        "            \"Action\": [\n" +
                        "                \"s3:GetBucketLocation\",\n" +
                        "                \"s3:ListBucket\"\n" +
                        "            ],\n" +
                        "            \"Effect\": \"Allow\",\n" +
                        "            \"Principal\": \"*\",\n" +
                        "            \"Resource\": \"arn:aws:s3:::%s\"\n" +
                        "        },\n" +
                        "        {\n" +
                        "            \"Action\": \"s3:GetObject\",\n" +
                        "            \"Effect\": \"Allow\",\n" +
                        "            \"Principal\": \"*\",\n" +
                        "            \"Resource\": \"arn:aws:s3:::%s/*\"\n" +
                        "        }\n" +
                        "    ],\n" +
                        "    \"Version\": \"2012-10-17\"\n" +
                        "}\n";

                String policyJson = String.format(bucketPolicy, bucket, bucket);
                minioClient.setBucketPolicy(
                        SetBucketPolicyArgs.builder().bucket(bucket).config(policyJson).build());
            }

            //2. 파일명 + UUID
            fileName = generateFileName(file.getOriginalFilename());
            log.info("{} bucket에 이미지 저장. 파일 명: {}", bucket, fileName);
            //3. 이미지 업로드
            InputStream inputStream = file.getInputStream();
            String contentType = file.getContentType();
            PutObjectArgs args = PutObjectArgs.builder()
                    .bucket(bucket)
                    .object(fileName)
                    .stream(inputStream, inputStream.available(), -1)
                    .contentType(contentType)
                    .build();
            minioClient.putObject(args);

        } catch (Exception e) {
            log.warn("Exception occurred while saving contents : {}", e.getMessage(), e);
        }
        return fileName;
    }

    @Override
    public String getUrl(String bucket, String fileName) {
        String url = null;
        try {
            url = minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Method.GET)
                            .bucket(bucket)
                            .object(fileName)
                            .expiry(12, TimeUnit.HOURS)
                            .build());
        } catch (Exception e) {
            log.warn("Exception Occurred while getting: {}", e.getMessage(), e);
        }
        return url;
    }

    //Minio에 저장되는 파일명 : username_asdlkf-329skjlv-kncxm.png
    private String generateFileName(String originalFileName) {
        //현재 인증 사용자 가져오기
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        String username = "";
        if (principal instanceof FreshBidUserDetails userDetails) {
            username = userDetails.getUsername();
        } else if (principal instanceof String) {
            username = (String) principal;
        }

        //확장자 가져오기
        String ext = "";
        int dotIndex = originalFileName.lastIndexOf(".");
        if (dotIndex > 0) {
            ext = originalFileName.substring(dotIndex); // .png, .jpg 등 확장자 추출
        }

        return username + "_" + UUID.randomUUID() + ext;
    }
}
