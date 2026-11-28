INTERACTIVE STORY ARCHIVE
Mở index.html trực tiếp hoặc tải toàn bộ lên GitHub Pages. Không cần cài thư viện.
Sửa stories/*.js để đổi tên banner, thêm chương hoặc nội dung. Nội dung hiện tại chỉ là mẫu, không phải truyện chính thức.
Mỗi chương có title, blocks và logo tùy chọn. Logo mặc định assets/chapter-logo.svg là biểu tượng mẫu tự thiết kế; thay đường dẫn logo bằng ảnh của em.
Các block: narration, bold, italic, dialogue (speaker, text), image/banner (src, alt), sound (src), divider, choices (options: label, blocks). Có thể dùng **đậm** và *nghiêng* trong text. Sao chép một chương để thêm chương mới, giữ dấu phẩy giữa các phần tử.
CSS: --width, --gap, --hover-scale, --title-color, --chapter-logo-size, --reading-size ở đầu style.css. Ảnh banner được sao chép nguyên bản, không cắt hoặc đổi màu. Nền HTML trong suốt; nền có sẵn trong ảnh vẫn giữ nguyên.
Dropdown mở độc lập, có thể mở nhiều chương. Lựa chọn có thể đổi lại. Không lưu lựa chọn sau khi tải lại.
Wix Rich Content: chiều cao nội dung bên trong tự tăng, nhưng iframe Wix không tự tăng theo; cần đặt chiều cao khung phù hợp hoặc dùng trang riêng. Không ép ẩn thanh cuộn vì sẽ làm mất nội dung.

Banner trong truyện: {type: "banner", src: "assets/canh.jpg", alt: "Mô tả", position: "center"}. Banner cắt theo tỷ lệ 4.7:1, chỉnh --story-banner-ratio trong CSS. type: "image" giữ nguyên tỷ lệ ảnh. Chương 1 Abyssal Recall có banner mẫu dùng asset có sẵn; thay bằng ảnh cảnh truyện của em.
