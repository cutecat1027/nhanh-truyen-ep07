
'use strict';
// =================================
// TẠO PHẦN TỬ HTML
// =================================
const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
};
// =================================
// ĐỊNH DẠNG CHỮ ĐẬM VÀ NGHIÊNG
// =================================
function rich(n, text = '') {
    String(text)
        .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
        .forEach(s => {
            if (s.startsWith('**') && s.endsWith('**')) {
                n.append(el('strong', '', s.slice(2, -2)));
            } else if (s.startsWith('*') && s.endsWith('*')) {
                n.append(el('em', '', s.slice(1, -1)));
            } else {
                n.append(document.createTextNode(s));
            }
        });
    return n;
}
// =================================
// XỬ LÝ NỘI DUNG TRUYỆN
// =================================
function blocks(items = []) {
    const root = el('div', 'blocks');
    for (const b of items) {
        let n;
        switch (b.type) {
            // Văn dẫn truyện
            case 'narration':
                n = rich(el('p', 'narration'), b.text);
                break;
            // Chữ đậm và chữ nghiêng
            case 'bold':
            case 'italic':
                n = el('p');
                n.append(
                    rich(
                        el(b.type === 'bold' ? 'strong' : 'em'),
                        b.text
                    )
                );
                break;
            // Lời thoại nhân vật
            case 'dialogue': {
                const name = String(b.speaker || '');
                const role =
                    name.toLowerCase() === 'mc' ? 'mc' :
                    name.toLowerCase() === 'sylus' ? 'sylus' : '';
                n = el('div', 'character ' + role);
                n.append(
                    el('div', 'speaker', name),
                    rich(el('p', 'dialogue'), b.text)
                );
                break;
            }
// =================================
// GIAO DIỆN HOLOGRAM TƯƠNG TÁC
// =================================
case 'hologram': {
    n = el('div', 'hologram-block');
    // Ảnh nền bối cảnh
    if (b.src) {
        n.style.backgroundImage = `url("${b.src}")`;
    }
    // Các thông số tùy chỉnh
    const settings = {
        height: '--holo-height',
        width: '--holo-width',
        x: '--holo-x',
        y: '--holo-y',
        opacity: '--holo-opacity',
        buttonX: '--holo-button-x',
        buttonY: '--holo-button-y'
    };
    for (const [key, variable] of Object.entries(settings)) {
        if (b[key] != null) {
            n.style.setProperty(variable, b[key]);
        }
    }
    if (b.position) {
        n.style.backgroundPosition = b.position;
    }
    // Màn hình hologram
    const screen = el('div', 'hologram-screen');
    const heading = el(
        'div',
        'hologram-heading',
        b.title || 'SYSTEM TERMINAL'
    );
    const content = rich(
        el('div', 'hologram-content'),
        b.text || ''
    );
    const warning = rich(
        el('div', 'hologram-warning'),
        b.warning || ''
    );
    if (!b.warning) warning.hidden = true;
    screen.append(heading, content, warning);
    // Khu vực nút tương tác
    const actions = el('div', 'hologram-actions');
    // Nội dung xuất hiện sau khi tương tác
    const result = el('div', 'hologram-result');
    result.setAttribute('aria-live', 'polite');
    for (const option of b.options || []) {
        const btn = el(
            'button',
            'hologram-button',
            option.label
        );
        btn.type = 'button';
        btn.addEventListener('click', () => {
            // Thay đổi nội dung màn hình
            if (option.text != null) {
                content.replaceChildren();
                rich(content, option.text);
            }
            // Thay đổi tiêu đề
            if (option.title != null) {
                heading.textContent = option.title;
            }
            // Thay đổi cảnh báo
            if (option.warning != null) {
                warning.replaceChildren();
                rich(warning, option.warning);
                warning.hidden = !option.warning;
            }
            // Thay đổi ảnh nền
            if (option.src) {
                n.style.backgroundImage =
                    `url("${option.src}")`;
            }
            // Đổi nội dung nút
            if (option.newLabel != null) {
                btn.textContent = option.newLabel;
            }
            // Hiệu ứng xác nhận thành công
            if (option.success) {
                screen.classList.add('hologram-success');
            }
            // Hiển thị nội dung truyện tiếp theo
            if (option.blocks) {
                result.replaceChildren(
                    blocks(option.blocks)
                );
            }
            // Vô hiệu hóa nút sau khi nhấn
            if (option.once) {
                btn.disabled = true;
            }
        });
        actions.append(btn);
    }
    n.append(screen, actions, result);
    break;
}
            // Đoạn văn có ảnh nền
case 'imageText': {
    n = el('div', 'image-text');
    // Đường dẫn ảnh nền
    n.style.backgroundImage =
        `url("${b.src}")`;
    // Vị trí ảnh nền
    if (b.position) {
        n.style.backgroundPosition = b.position;
    }
    // Độ tối của lớp phủ
    if (b.overlay != null) {
        n.style.setProperty(
            '--image-text-overlay',
            b.overlay
        );
    }
    // Chiều cao tối thiểu
    if (b.height != null) {
        n.style.minHeight =
            typeof b.height === 'number'
                ? b.height + 'px'
                : b.height;
    }
    // Nội dung văn bản
    const content = rich(
        el('p', 'image-text-content'),
        b.text
    );
    n.append(content);
    break;
}
// Hình ảnh và banner minh họa
// // DIZZY VISION — tự động lặp khi xuất hiện
case 'dizzy': {
                n = el('div', 'dizzy-block');
                const scene = el('div', 'dizzy-scene');
                const img = el('img', 'dizzy-main');
                img.src = b.src;
                img.alt = b.alt || '';
                img.loading = 'lazy';
                const keys = ['width', 'height', 'duration', 'blur', 'zoom', 'radius', 'position', 'fit'];
                for (const key of keys) {
                    if (b[key] == null) continue;
                    let value = String(b[key]);
                    if (typeof b[key] === 'number') {
                        if (['width', 'height', 'blur', 'radius'].includes(key)) value += 'px';
                        if (key === 'duration') value += 's';
                    }
                    n.style.setProperty('--dizzy-' + key, value);
                }
                scene.append(img);
                n.append(scene);
                if ('IntersectionObserver' in window) {
                    const observer = new IntersectionObserver(entries => {
                        for (const entry of entries) {
                            scene.classList.toggle('is-playing', entry.isIntersecting);
                        }
                    }, { threshold: 0 });
                    observer.observe(scene);
                } else {
                    scene.classList.add('is-playing');
                }
                const control = el('button', 'dizzy-control', 'Tạm dừng hiệu ứng');
                control.type = 'button';
                control.setAttribute('aria-pressed', 'false');
                control.addEventListener('click', () => {
                    const paused = scene.classList.toggle('is-paused');
                    control.textContent = paused ? 'Tiếp tục hiệu ứng' : 'Tạm dừng hiệu ứng';
                    control.setAttribute('aria-pressed', String(paused));
                });
                n.append(control);
                if (b.text) n.append(rich(el('p', 'dizzy-caption'), b.text));
                break;
            }

            
            
// Hình ảnh và video banner minh họa

case 'floatingHologram': {

    n = el('div', 'floating-hologram');

    // Thông số tùy chỉnh riêng cho từng ảnh

    const settings = {
        width: '--floating-width',
        height: '--floating-height',
        radius: '--floating-radius',
        distance: '--floating-distance',
        duration: '--floating-duration',
        brightness: '--floating-brightness'
    };

    for (const [key, variable] of Object.entries(settings)) {

        if (b[key] != null) {

            let value = String(b[key]);

            if (typeof b[key] === 'number') {

                if (['width', 'height', 'radius', 'distance'].includes(key)) {
                    value += 'px';
                }

                if (key === 'duration') {
                    value += 's';
                }
            }

            n.style.setProperty(variable, value);
        }
    }

    // Tạo ảnh nền cố định

    const background = el(
        'div',
        'floating-background'
    );

    background.style.backgroundImage =
        `url("${b.src}")`;

    n.append(background);

    // Tạo các lớp che vị trí màn hình gốc

    for (let i = 1; i <= 4; i++) {

        const cover = el(
            'div',
            `floating-cover floating-panel-${i}`
        );

        n.append(cover);
    }

    // Tạo 4 màn hình hologram chuyển động

    for (let i = 1; i <= 4; i++) {

        const panel = el(
            'div',
            `floating-panel floating-panel-${i}`
        );

        panel.style.backgroundImage =
            `url("${b.src}")`;

        n.append(panel);
    }

    n.setAttribute('role', 'img');

    n.setAttribute(
        'aria-label',
        b.alt || 'Floating hologram'
    );

    break;
}

case 'analogFilm': {

    n = el('div', 'analog-film');

    // Thông số tùy chỉnh

    const settings = {
        width: '--film-width',
        height: '--film-height',
        radius: '--film-radius',
        opacity: '--film-opacity',
        sepia: '--film-sepia',
        saturation: '--film-saturation',
        contrast: '--film-contrast',
        brightness: '--film-brightness',
        vignette: '--film-vignette',
        blend: '--film-blend',
        fit: '--film-fit',
        position: '--film-position'
    };

    for (const [key, variable] of Object.entries(settings)) {

        if (b[key] == null) continue;

        let value = String(b[key]);

        if (
            typeof b[key] === 'number' &&
            ['width', 'height', 'radius'].includes(key)
        ) {
            value += 'px';
        }

        n.style.setProperty(variable, value);
    }

    // Ảnh gốc

    const img = el('img', 'analog-film-image');

    img.src = b.src;
    img.alt = b.alt || '';
    img.loading = 'lazy';

    // Video hiệu ứng phim cũ

    const overlay = el(
        'video',
        'analog-film-overlay'
    );

    overlay.src = b.overlay;
    overlay.loop = true;
    overlay.muted = true;
    overlay.playsInline = true;
    overlay.controls = false;
    overlay.preload = 'metadata';

    overlay.setAttribute('aria-hidden', 'true');

    n.append(img, overlay);

    // Chỉ phát video khi ảnh xuất hiện

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    if ('IntersectionObserver' in window) {

        const observer = new IntersectionObserver(
            entries => {

                for (const entry of entries) {

                    if (
                        entry.isIntersecting &&
                        !reducedMotion.matches
                    ) {

                        overlay.play().catch(() => {});

                    } else {

                        overlay.pause();
                    }
                }
            },
            { threshold: 0 }
        );

        observer.observe(n);

    } else if (!reducedMotion.matches) {

        overlay.play().catch(() => {});
    }

    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) {
            overlay.pause();
        }
    });

    break;
}

case 'image':
case 'banner': {

    // Tự động nhận diện video
    const isVideo = /\.(mp4|webm|ogg)(?:[?#].*)?$/i
        .test(b.src || '');

    // Tạo phần tử ảnh hoặc video
    n = el(
        isVideo ? 'video' : 'img',
        b.type === 'banner'
            ? 'story-image story-banner'
            : 'story-image'
    );

    n.src = b.src;

    if (isVideo) {

        n.autoplay = b.autoplay ?? true;
        n.loop = b.loop ?? true;
        n.muted = b.muted ?? true;
        n.playsInline = true;
        n.controls = b.controls ?? false;
        n.preload = 'metadata';

        if (b.poster) {
            n.poster = b.poster;
        }

    } else {

        n.alt = b.alt || '';
        n.loading = 'lazy';
    }

    // Hiệu ứng đèn đỏ cảnh báo
    if (b.type === 'banner' && b.effect === 'alarm') {
        n.classList.add('alarm-banner');
    }

// Hiệu ứng vụ nổ khi người đọc nhìn thấy banner

if (b.type === 'banner' && b.effect === 'explosion') {

    if ('IntersectionObserver' in window) {

        const observer = new IntersectionObserver(entries => {

            for (const entry of entries) {

                if (entry.isIntersecting) {

                    n.classList.add('explosion-banner');

                    observer.disconnect();
                }
            }

        }, {
            threshold: 0.3
        });

        observer.observe(n);

    } else {

        n.classList.add('explosion-banner');
    }
}


    // Vị trí ảnh hoặc video
    if (b.position) {
        n.style.objectPosition = b.position;
    }

    // Tùy chỉnh chiều rộng
    if (b.width != null) {
        n.style.width = typeof b.width === 'number'
            ? b.width + 'px'
            : b.width;
    }

    // Tùy chỉnh chiều cao
    if (b.height != null) {
        n.style.height = typeof b.height === 'number'
            ? b.height + 'px'
            : b.height;
    }

    // Tùy chỉnh cách hiển thị
    if (b.fit) {
        n.style.objectFit = b.fit;
    }

    break;
}



            // Âm thanh
            case 'sound':
                n = el('audio', 'story-audio');
                n.controls = true;
                n.preload = 'none';
                n.src = b.src;
                break;
            // Đường phân cách
            case 'divider':
                n = el('hr', 'divider');
                break;
            // Lựa chọn tương tác
            case 'choices': {
                n = el('div', 'choices');
                const result = el('div', 'choice-result');
                result.setAttribute('aria-live', 'polite');
                const buttons = [];
                for (const o of b.options || []) {
                    const btn = el('button', 'choice', o.label);
                    btn.type = 'button';
                    btn.setAttribute('aria-pressed', 'false');
                    buttons.push(btn);
                    btn.addEventListener('click', () => {
                        buttons.forEach(x =>
                            x.setAttribute(
                                'aria-pressed',
                                String(x === btn)
                            )
                        );
                        result.replaceChildren(
                            blocks(o.blocks)
                        );
                    });
                    n.append(btn);
                }
                n.append(result);
                break;
            }
            default:
                continue;
        }
        // =================================
        // TÙY CHỈNH ĐỊNH DẠNG TỪNG BLOCK
        // =================================
        const target = b.type === 'dialogue'
            ? n.querySelector('.dialogue')
            : n;
        // Màu chữ
        if (b.color && CSS.supports('color', String(b.color))) {
            target.style.color = b.color;
        }
        // Kích thước chữ
        if (b.size !== undefined) {
            const size = typeof b.size === 'number'
                ? b.size + 'px'
                : String(b.size);
            if (CSS.supports('font-size', size)) {
                target.style.fontSize = size;
            }
        }
        // Chuyển giá trị số thành px
        const length = value =>
            typeof value === 'number'
                ? value + 'px'
                : String(value);
        // Thụt lề trái
        if (b.indent != null) {
            target.style.paddingLeft = length(b.indent);
        }
        // Thụt lề phải
        if (b.indentRight != null) {
            target.style.paddingRight = length(b.indentRight);
        }
        // Thụt dòng đầu tiên
        if (b.firstIndent != null) {
            target.style.textIndent = length(b.firstIndent);
        }
        // Căn chỉnh chữ
        if (['left', 'center', 'right', 'justify'].includes(b.align)) {
            target.style.textAlign = b.align;
        }
        // Độ giãn dòng
        if (b.lineHeight != null) {
            target.style.lineHeight = String(b.lineHeight);
        }
        root.append(n);
    }
    return root;
}
// =================================
// TẠO CÁC NHÁNH TRUYỆN
// =================================
for (const story of window.STORIES || []) {
    const branch = el('details', 'branch');
    // Nhận diện nhân vật để áp dụng CSS riêng
    branch.dataset.character =
        String(story.character || '').trim().toLowerCase();
    // Tạo banner
    const banner = el('summary', 'banner');
    const img = el('img');
    img.src = story.image;
    img.alt = '';
    // =================================
    // TITLE VÀ SUBTITLE - PHẦN MỚI
    // =================================
    const heading = el('span', 'banner-heading');
    // Tiêu đề chính
    heading.append(
        el('span', 'banner-title', story.title)
    );
    // Tiêu đề phụ
    if (story.subtitle) {
        heading.append(
            el('span', 'banner-subtitle', story.subtitle)
        );
    }
    // Ghép các thành phần của banner
    banner.append(
        img,
        heading,
        el('span', 'banner-arrow', '⌄')
    );
    branch.append(banner);
    // =================================
    // TẠO DANH SÁCH CHƯƠNG TRUYỆN
    // =================================
    const list = el('div', 'chapters');
    for (const ch of story.chapters || []) {
        const chapter = el('details', 'chapter');
        const title = el('summary', 'chapter-title');
        // Logo chương
        const logo = el('img');
        logo.src =
            ch.logo ||
            story.logo ||
            'assets/chapter-logo.svg';
        logo.alt = '';
        logo.addEventListener('error', () => {
            logo.hidden = true;
        });
// =================================
// TIÊU ĐỀ VÀ PHỤ ĐỀ CHƯƠNG TRUYỆN
// =================================
const chapterHeading = el('span', 'chapter-heading');
// Tiêu đề chính
chapterHeading.append(
    el('span', 'chapter-name', ch.title)
);
// Phụ đề chương truyện
if (ch.subtitle) {
    chapterHeading.append(
        el('span', 'chapter-subtitle', ch.subtitle)
    );
}
// Ghép logo, tiêu đề và phụ đề
title.append(
    logo,
    chapterHeading
);
        // Nội dung đọc truyện
        const reader = el('article', 'reader');
        reader.append(blocks(ch.blocks));
        chapter.append(title, reader);
        list.append(chapter);
    }
    branch.append(list);
    document.getElementById('archive').append(branch);
}
