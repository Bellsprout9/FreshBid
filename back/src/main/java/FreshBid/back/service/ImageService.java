package FreshBid.back.service;

import org.springframework.web.multipart.MultipartFile;

public interface ImageService {

    //특정 bucket에 file을 올리는 method
    String uploadImage(MultipartFile file, String bucket);
}
