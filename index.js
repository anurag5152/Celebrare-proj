const pages = [
    {
        id: 1,
        image: './image1.jpeg',
        label: 'Page 1',
        texts: []
    },
    {
        id: 2,
        image: './image2.jpeg',
        label: 'Page 2',
        texts: []
    },
    {
        id: 3,
        image: './image3.jpeg',
        label: 'Page 3',
        texts: []
    }
];

let currentPageIndex = 0;
let selectedTextId = null;
let swiper;
let isDragging = false;
let isResizing = false;
let currentDragElement = null;
let startX = 0;
let startY = 0;
let startWidth = 0;

function init() {
    addDefaultTextToPages();
    createThumbnails();
    createSlides();
    initSwiper();
    initEventListeners();
    renderTexts();
}

// default text for images
function addDefaultTextToPages() {
    pages.forEach((page, index) => {
        if (page.texts.length === 0) {
            const defaultText = {
                id: Date.now() + index,
                content: index === 0 ? 'We invite you and your family\'s\ngracious presence and blessing' : 
                         index === 1 ? 'Sujata Pradhan\nweds\nAtul Kashyap' : 
                         'Join us for the celebration',
                x: 50,
                y: 100,
                width: 300,
                fontSize: 28,
                fontStyle: 'Charm',
                fontWeight: 'normal',
                color: '#8B4513',
                align: 'center',
                lineHeight: 1.5
            };
            page.texts.push(defaultText);
        }
    });
}

function createThumbnails() {
    const container = document.getElementById('thumbnails');
    container.innerHTML = '';
    
    pages.forEach((page, index) => {
        const thumb = document.createElement('div');
        thumb.className = `thumbnail ${index === 0 ? 'active' : ''}`;
        thumb.innerHTML = `
            <img src="${page.image}" alt="${page.label}">
            <div class="thumbnail-label">${page.label}</div>
        `;
        thumb.addEventListener('click', () => {
            swiper.slideTo(index);
        });
        container.appendChild(thumb);
    });
}

function createSlides() {
    const wrapper = document.getElementById('swiperWrapper');
    wrapper.innerHTML = '';
    
    pages.forEach((page, index) => {
        const slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.innerHTML = `
            <div class="image-container" data-page="${index}" style="background-image: url('${page.image}')">
            </div>
        `;
        wrapper.appendChild(slide);
    });
}

function initSwiper() {
    swiper = new Swiper('.swiper', {
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        slidesPerView: 1,
        spaceBetween: 0,
        on: {
            slideChange: function() {
                currentPageIndex = this.activeIndex;
                updateThumbnailActive();
                renderTexts();
                selectedTextId = null;
                updateControls();
            }
        }
    });
}

function updateThumbnailActive() {
    const thumbs = document.querySelectorAll('.thumbnail');
    thumbs.forEach((thumb, index) => {
        thumb.classList.toggle('active', index === currentPageIndex);
    });
}

function renderTexts() {
    const container = document.querySelector(`.image-container[data-page="${currentPageIndex}"]`);
    if (!container) return;
    
    container.querySelectorAll('.draggable-text').forEach(el => el.remove());
    
    pages[currentPageIndex].texts.forEach(text => {
        const textEl = createTextElement(text);
        container.appendChild(textEl);
    });
}

function createTextElement(text) {
    const wrapper = document.createElement('div');
    wrapper.className = 'draggable-text';
    wrapper.dataset.id = text.id;
    wrapper.style.left = text.x + 'px';
    wrapper.style.top = text.y + 'px';
    wrapper.style.width = text.width + 'px';
    wrapper.style.fontSize = text.fontSize + 'px';
    wrapper.style.fontFamily = text.fontStyle;
    
    const fontWeightStyle = text.fontWeight.includes('italic') ? 'italic' : 'normal';
    const fontBold = text.fontWeight.includes('bold') ? 'bold' : 'normal';
    wrapper.style.fontStyle = fontWeightStyle;
    wrapper.style.fontWeight = fontBold;
    
    wrapper.style.color = text.color;
    wrapper.style.textAlign = text.align;
    wrapper.style.lineHeight = text.lineHeight;
    wrapper.textContent = text.content;
    
    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'resize-handle';
    wrapper.appendChild(resizeHandle);
    
    wrapper.addEventListener('mousedown', handleMouseDown);
    wrapper.addEventListener('click', (e) => {
        if (e.target === resizeHandle) return;
        e.stopPropagation();
        selectText(text.id);
    });
    
    resizeHandle.addEventListener('mousedown', handleResizeStart);
    
    return wrapper;
}

function handleMouseDown(e) {
    if (e.target.classList.contains('resize-handle')) {
        return;
    }
    
    e.preventDefault();
    e.stopPropagation();
    
    isDragging = true;
    currentDragElement = e.currentTarget;
    
    const elementRect = currentDragElement.getBoundingClientRect();
    
    if (swiper) swiper.allowTouchMove = false;
    
    startX = e.clientX - elementRect.left;
    startY = e.clientY - elementRect.top;
    
    selectText(parseInt(currentDragElement.dataset.id));
    
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
}

function handleDragMove(e) {
    if (!isDragging || !currentDragElement) return;
    
    e.preventDefault();
    
    const container = currentDragElement.parentElement;
    const containerRect = container.getBoundingClientRect();
    
    let newX = e.clientX - containerRect.left - startX;
    let newY = e.clientY - containerRect.top - startY;
    
    const maxX = containerRect.width - currentDragElement.offsetWidth;
    const maxY = containerRect.height - currentDragElement.offsetHeight;
    
    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));
    
    currentDragElement.style.left = newX + 'px';
    currentDragElement.style.top = newY + 'px';
    
    const textId = parseInt(currentDragElement.dataset.id);
    const text = pages[currentPageIndex].texts.find(t => t.id === textId);
    if (text) {
        text.x = newX;
        text.y = newY;
    }
}

function handleDragEnd(e) {
    isDragging = false;
    currentDragElement = null;
    
    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
    
    if (swiper) swiper.allowTouchMove = true;
}

function handleResizeStart(e) {
    e.preventDefault();
    e.stopPropagation();
    
    isResizing = true;
    currentDragElement = e.target.parentElement;
    
    startX = e.clientX;
    startY = e.clientY;
    startWidth = currentDragElement.offsetWidth;
    
    selectText(parseInt(currentDragElement.dataset.id));
    
    if (swiper) swiper.allowTouchMove = false;
    
    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
}

function handleResizeMove(e) {
    if (!isResizing || !currentDragElement) return;
    
    e.preventDefault();
    
    const deltaX = e.clientX - startX;
    let newWidth = startWidth + deltaX;
    
    const container = currentDragElement.parentElement;
    const containerRect = container.getBoundingClientRect();
    const currentLeft = parseInt(currentDragElement.style.left);
    const maxWidth = containerRect.width - currentLeft - 10;
    
    newWidth = Math.max(50, Math.min(newWidth, maxWidth));
    
    currentDragElement.style.width = newWidth + 'px';
    
    const textId = parseInt(currentDragElement.dataset.id);
    const text = pages[currentPageIndex].texts.find(t => t.id === textId);
    if (text) {
        text.width = newWidth;
    }
}

function handleResizeEnd(e) {
    isResizing = false;
    currentDragElement = null;
    
    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);
    
    if (swiper) swiper.allowTouchMove = true;
}

function selectText(id) {
    selectedTextId = id;
    
    document.querySelectorAll('.draggable-text').forEach(el => {
        el.classList.remove('selected');
    });
    
    const selectedEl = document.querySelector(`.draggable-text[data-id="${id}"]`);
    if (selectedEl) {
        selectedEl.classList.add('selected');
    }
    
    updateControls();

    if (swiper) swiper.allowTouchMove = false;
}

function updateControls() {
    const text = pages[currentPageIndex].texts.find(t => t.id === selectedTextId);
    
    if (!text) {
        document.getElementById('textContent').value = '';
        return;
    }
    
    document.getElementById('textContent').value = text.content;
    document.getElementById('fontStyle').value = text.fontStyle;
    document.getElementById('fontWeight').value = text.fontWeight;
    document.getElementById('fontSize').value = text.fontSize;
    document.getElementById('fontSizeValue').textContent = text.fontSize + 'px';
    document.getElementById('textColor').value = text.color;
    document.getElementById('colorValue').textContent = text.color;
    document.getElementById('lineHeight').value = text.lineHeight;
    document.getElementById('lineHeightValue').textContent = text.lineHeight;
    
    document.querySelectorAll('[data-align]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.align === text.align);
    });
}

function updateTextProperty(property, value) {
    if (!selectedTextId) return;
    
    const text = pages[currentPageIndex].texts.find(t => t.id === selectedTextId);
    if (text) {
        text[property] = value;
        renderTexts();
        selectText(selectedTextId);
    }
}

function initEventListeners() {
    document.getElementById('textContent').addEventListener('input', (e) => {
        updateTextProperty('content', e.target.value);
    });

    document.getElementById('fontStyle').addEventListener('change', (e) => {
        updateTextProperty('fontStyle', e.target.value);
    });

    document.getElementById('fontWeight').addEventListener('change', (e) => {
        updateTextProperty('fontWeight', e.target.value);
    });

    document.getElementById('fontSize').addEventListener('input', (e) => {
        const size = parseInt(e.target.value);
        document.getElementById('fontSizeValue').textContent = size + 'px';
        updateTextProperty('fontSize', size);
    });

    document.getElementById('textColor').addEventListener('input', (e) => {
        document.getElementById('colorValue').textContent = e.target.value;
        updateTextProperty('color', e.target.value);
    });

    document.getElementById('lineHeight').addEventListener('input', (e) => {
        const height = parseFloat(e.target.value);
        document.getElementById('lineHeightValue').textContent = height;
        updateTextProperty('lineHeight', height);
    });

    document.querySelectorAll('[data-align]').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!selectedTextId) return;
            
            document.querySelectorAll('[data-align]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateTextProperty('align', btn.dataset.align);
        });
    });

    document.getElementById('addTextButton').addEventListener('click', () => {
        const newText = {
            id: Date.now(),
            content: 'New Text',
            x: 50,
            y: 50,
            width: 200,
            fontSize: 28,
            fontStyle: 'Charm',
            fontWeight: 'normal',
            color: '#8B4513',
            align: 'center',
            lineHeight: 1.5
        };
        pages[currentPageIndex].texts.push(newText);
        renderTexts();
        selectText(newText.id);
    });

    document.getElementById('deleteTextButton').addEventListener('click', () => {
        if (!selectedTextId) return;
        
        pages[currentPageIndex].texts = pages[currentPageIndex].texts.filter(t => t.id !== selectedTextId);
        selectedTextId = null;
        renderTexts();
        updateControls();
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.draggable-text') && !e.target.closest('.right-sidebar')) {
            selectedTextId = null;
            document.querySelectorAll('.draggable-text').forEach(el => {
                el.classList.remove('selected');
            });
            if (swiper) swiper.allowTouchMove = true;
        }
    });
}

document.addEventListener('DOMContentLoaded', init);