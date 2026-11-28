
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

            // Hình ảnh và banner minh họa
            case 'image':
            case 'banner':

                n = el(
                    'img',
                    b.type === 'banner'
                        ? 'story-image story-banner'
                        : 'story-image'
                );

                n.src = b.src;
                n.alt = b.alt || '';
                n.loading = 'lazy';

                if (b.type === 'banner' && b.position) {
                    n.style.objectPosition = b.position;
                }

                break;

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
