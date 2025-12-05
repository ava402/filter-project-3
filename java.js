// ▬▬▬▬▬ عناصر DOM ▬▬▬▬▬
let saturate = document.getElementById("saturate");
let contrast = document.getElementById("contrast");
let brightness = document.getElementById("brightness");
let sepia = document.getElementById("sepia");
let grayscale = document.getElementById("grayscale");
let blur = document.getElementById("blur");
let hueRotate = document.getElementById("hue-rotate");

let upload = document.getElementById("upload");
let download = document.getElementById("download");
let img = document.getElementById("img");
let reset = document.getElementById("reset-btn");
let imgBox = document.querySelector('.img-box');
let canvas = document.getElementById("canvas");
let ctx = canvas.getContext('2d');

let loadingSpinner = document.getElementById("loading-spinner");
let darkModeToggle = document.getElementById("dark-mode-toggle");
let undoBtn = document.getElementById("undo-btn");
let redoBtn = document.getElementById("redo-btn");

let filterHistory = [];
let historyIndex = -1;

// ▬▬▬▬▬ دالة تطبيق الفلاتر (للعرض على الشاشة - الحل لمشكلة iOS/Safari) ▬▬▬▬▬
function applyFilter() {
    // نستخدم خاصية CSS filter للعرض المباشر لأنها موثوقة على iOS/Safari
    canvas.style.filter = `
        saturate(${saturate.value}%)
        contrast(${contrast.value}%)
        brightness(${brightness.value}%)
        sepia(${sepia.value}%)
        grayscale(${grayscale.value})
        blur(${blur.value}px)
        hue-rotate(${hueRotate.value}deg)
    `;
}

// ▬▬▬▬▬ حفظ واسترجاع الفلاتر ▬▬▬▬▬
function saveFilterState() {
    const currentState = {
        saturate: saturate.value,
        contrast: contrast.value,
        brightness: brightness.value,
        sepia: sepia.value,
        grayscale: grayscale.value,
        blur: blur.value,
        hueRotate: hueRotate.value,
    };
    filterHistory = filterHistory.slice(0, historyIndex + 1);
    filterHistory.push(currentState);
    historyIndex++;
    updateHistoryButtons();
}

function loadFilterState(state) {
    saturate.value = state.saturate;
    contrast.value = state.contrast;
    brightness.value = state.brightness;
    sepia.value = state.sepia;
    grayscale.value = state.grayscale;
    blur.value = state.blur;
    hueRotate.value = state.hueRotate;
    
    applyFilter();
}

function updateHistoryButtons() {
    undoBtn.disabled = historyIndex <= 0;
    redoBtn.disabled = historyIndex >= filterHistory.length - 1;
}

// ▬▬▬▬▬ RESET ▬▬▬▬▬
function resetValue() {
    saturate.value = 100;
    contrast.value = 100;
    brightness.value = 100;
    sepia.value = 0;
    grayscale.value = 0;
    blur.value = 0;
    hueRotate.value = 0;

    // تطبيق فلتر CSS "none" لإزالة التأثيرات المرئية على الكانفاس
    canvas.style.filter = "none";
    
    // إعادة رسم الصورة الأصلية لتحديث حالة الكانفاس
    if (img.src && img.style.display === "none") {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    filterHistory = [];
    historyIndex = -1;
    updateHistoryButtons();
}

// ▬▬▬▬▬ Dark Mode ▬▬▬▬▬
window.onload = function() {
    document.getElementById("main-content").style.display = "none";

    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark-mode");
    }
};

darkModeToggle.onclick = function() {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
};

// ▬▬▬▬▬ زر الدخول ▬▬▬▬▬
document.getElementById("enter").onclick = function() {
    let screen = document.getElementById("welcome-screen");
    screen.style.animation = "fadeOut 1s forwards";

    setTimeout(() => {
        screen.style.display = "none";
        document.getElementById("main-content").style.display = "grid";
    }, 900);
};

// ▬▬▬▬▬ رفع الصورة ▬▬▬▬▬
upload.onchange = function() {
    resetValue();
    loadingSpinner.style.display = "block";

    let file = new FileReader();
    file.readAsDataURL(upload.files[0]);

    file.onload = function() {
        img.src = file.result;
    };

    img.onload = function() {
        // ضبط Canvas بما يتناسب مع الهواتف (iPhone/Android)
        let maxWidth = window.innerWidth * 0.8;
        let maxHeight = window.innerHeight * 0.6;
        let ratio = Math.min(maxWidth / img.width, maxHeight / img.height, 1);

        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        
        // مسح الكانفاس قبل الرسم
        ctx.clearRect(0, 0, canvas.width, canvas.height); 

        // رسم الصورة على الكانفاس مرة واحدة فقط
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // إخفاء الصورة الأصلية بعد الرسم
        img.style.display = "none";
        loadingSpinner.style.display = "none";

        saveFilterState(); // حفظ الحالة الأولية
    };
};

// ▬▬▬▬▬ تطبيق الفلاتر على كل Inputs ▬▬▬▬▬
let filter = document.querySelectorAll("ul li input");
filters.forEach(filter => {
    filter.addEventListener("input", function() {
        imgBox.classList.add('pulse');
        setTimeout(() => { imgBox.classList.remove('pulse'); }, 300);
        applyFilter(); // سيطبق الفلتر كخاصية CSS للعرض
    });
    filter.addEventListener("change", saveFilterState);
});

// ▬▬▬▬▬ تحميل الصورة (الحل لضمان تضمين الفلاتر في الملف المُنزَّل) ▬▬▬▬▬
download.onclick = function() {
    // 1. إنشاء كانفاس مؤقت جديد بأبعاد الصورة الأصلية
    let tempCanvas = document.createElement('canvas');
    let tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = img.width;
    tempCanvas.height = img.height;
    
    // 2. تطبيق الفلاتر المختارة على سياق الكانفاس المؤقت (هنا يتم 'خبز' الفلتر في البكسلات)
    tempCtx.filter = `
        saturate(${saturate.value}%)
        contrast(${contrast.value}%)
        brightness(${brightness.value}%)
        sepia(${sepia.value}%)
        grayscale(${grayscale.value})
        blur(${blur.value}px)
        hue-rotate(${hueRotate.value}deg)
    `;
    
    // 3. رسم الصورة كاملة الأبعاد (باستخدام الفلاتر المطبقة في الخطوة 2)
    tempCtx.drawImage(img, 0, 0, img.width, img.height);
    
    // 4. تحميل الصورة من الكانفاس المؤقت الذي يحوي الفلاتر
    download.href = tempCanvas.toDataURL("image/png");
};

// ▬▬▬▬▬ Undo/Redo ▬▬▬▬▬
undoBtn.onclick = function() {
    if (historyIndex > 0) {
        historyIndex--;
        loadFilterState(filterHistory[historyIndex]);
        updateHistoryButtons();
    }
};

redoBtn.onclick = function() {
    if (historyIndex < filterHistory.length - 1) {
        historyIndex++;
        loadFilterState(filterHistory[historyIndex]);
        updateHistoryButtons();
    }
};// ▬▬▬▬▬ تحميل الصورة ▬▬▬▬▬
fileInput.onchange = function() {
    resetFilter();
    loadingSpinner.style.display = "block";
    let file = fileInput.files[0];
    img.src = URL.createObjectURL(file);
    imgBox.style.display = "block";

    img.onload = function() {
        // ضبط Canvas بما يتناسب مع الهواتف (iPhone/Android)
        let maxWidth = window.innerWidth * 0.8;
        let maxHeight = window.innerHeight * 0.6;
        let ratio = Math.min(maxWidth / img.width, maxHeight / img.height, 1);

        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        
        // مسح الكانفاس قبل الرسم
        ctx.clearRect(0, 0, canvas.width, canvas.height); 

        // رسم الصورة على الكانفاس مرة واحدة فقط
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // إخفاء الصورة الأصلية بعد الرسم
        img.style.display = "none";
        loadingSpinner.style.display = "none";

        saveFilterState(); // حفظ الحالة الأولية
    };
};

// ▬▬▬▬▬ تطبيق الفلاتر على كل Inputs ▬▬▬▬▬
let filters = document.querySelectorAll("ul li input");
filters.forEach(filter => {
    filter.addEventListener("input", function() {
        imgBox.classList.add('pulse');
        setTimeout(() => { imgBox.classList.remove('pulse'); }, 300);
        applyFilter(); // سيطبق الفلتر كخاصية CSS للعرض
    });
    filter.addEventListener("change", saveFilterState);
});

// ▬▬▬▬▬ دالة تطبيق الفلاتر يدوياً على البكسلات (تعمل على iPhone) ▬▬▬▬▬
function applyFiltersToCanvas(sourceCanvas, filters) {
    // إنشاء canvas مؤقت
    let tempCanvas = document.createElement('canvas');
    let tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = sourceCanvas.width;
    tempCanvas.height = sourceCanvas.height;
    
    // رسم الصورة الأصلية
    tempCtx.drawImage(sourceCanvas, 0, 0);
    
    // الحصول على بيانات البكسلات
    let imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    let data = imageData.data;
    
    // تطبيق الفلاتر يدوياً
    for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];
        
        // 1. Brightness (السطوع)
        let brightnessFactor = filters.brightness / 100;
        r *= brightnessFactor;
        g *= brightnessFactor;
        b *= brightnessFactor;
        
        // 2. Contrast (التباين)
        let contrastFactor = filters.contrast / 100;
        r = ((r / 255 - 0.5) * contrastFactor + 0.5) * 255;
        g = ((g / 255 - 0.5) * contrastFactor + 0.5) * 255;
        b = ((b / 255 - 0.5) * contrastFactor + 0.5) * 255;
        
        // 3. Saturate (التشبع)
        let gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
        let saturationFactor = filters.saturate / 100;
        r = gray + (r - gray) * saturationFactor;
        g = gray + (g - gray) * saturationFactor;
        b = gray + (b - gray) * saturationFactor;
        
        // 4. Grayscale (الأبيض والأسود)
        if (filters.grayscale > 0) {
            let grayValue = 0.299 * r + 0.587 * g + 0.114 * b;
            let grayscaleFactor = filters.grayscale;
            r = r * (1 - grayscaleFactor) + grayValue * grayscaleFactor;
            g = g * (1 - grayscaleFactor) + grayValue * grayscaleFactor;
            b = b * (1 - grayscaleFactor) + grayValue * grayscaleFactor;
        }
        
        // 5. Sepia (السيبيا - اللون القديم)
        if (filters.sepia > 0) {
            let sepiaR = (r * 0.393 + g * 0.769 + b * 0.189);
            let sepiaG = (r * 0.349 + g * 0.686 + b * 0.168);
            let sepiaB = (r * 0.272 + g * 0.534 + b * 0.131);
            let sepiaFactor = filters.sepia / 100;
            r = r * (1 - sepiaFactor) + sepiaR * sepiaFactor;
            g = g * (1 - sepiaFactor) + sepiaG * sepiaFactor;
            b = b * (1 - sepiaFactor) + sepiaB * sepiaFactor;
        }
        
        // 6. Hue Rotate (تدوير الألوان)
        if (filters.hueRotate !== 0) {
            let angle = filters.hueRotate * Math.PI / 180;
            let cosA = Math.cos(angle);
            let sinA = Mathsin(angle);
            
            let matrix = [
                cosA + (1 - cosA) / 3, (1 - cosA) / 3 - Math.sqrt(1/3) * sinA, (1 - cosA) / 3 + Math.sqrt(1/3) * sinA,
                (1 - cosA) / 3 + Math.sqrt(1/3) * sinA, cosA + (1 - cosA) / 3, (1 - cosA) / 3 - Math.sqrt(1/3) * sinA,
                (1 - cosA) / 3 - Math.sqrt(1/3) * sinA, (1 - cosA) / 3 + Math.sqrt(1/3) * sinA, cosA + (1 - cosA) / 3
            ];
            
            let newR = r * matrix[0] + g * matrix[1] + b * matrix[2];
            let newG = r * matrix[3] + g * matrix[4] + b * matrix[5];
            let newB = r * matrix[6] + g * matrix[7] + b * matrix[8];
            
            r = newR;
            g = newG;
            b = newB;
        }
        
        // حفظ القيم (مع التأكد أنها بين 0-255)
        data[i] = Math.max(0, Math.min(255, r));
        data[i + 1] = Math.max(0, Math.min(255, g));
        data[i + 2] = Math.max(0, Math.min(255, b));
    }
    
    // وضع البيانات المعدلة على Canvas
    tempCtx.putImageData(imageData, 0, 0);
    
    // 7. Blur (الضبابية) - يتطلب معالجة خاصة
    if (filters.blur > 0) {
        tempCanvas = applyBlur(tempCanvas, filters.blur);
    }
    
    return tempCanvas;
}

// ▬▬▬▬▬ دالة تطبيق Blur يدوياً ▬▬▬▬▬
function applyBlur(canvas, radius) {
    if (radius === 0) return canvas;
    
    let ctx = canvas.getContext('2d');
    let width = canvas.width;
    let height = canvas.height;
    
    // الحصول على بيانات الصورة
    let imageData = ctx.getImageData(0, 0, width, height);
    let data = imageData.data;
    
    // إنشاء نسخة من البيانات للقراءة
    let originalData = new Uint8ClampedArray(data);
    
    // تطبيق Box Blur بسيط
    let blurRadius = Math.min(Math.floor(radius), 10); // تحديد أقصى radius
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0, a = 0;
            let count = 0;
            
            // جمع قيم البكسلات المحيطة
            for (let dy = -blurRadius; dy <= blurRadius; dy++) {
                for (let dx = -blurRadius; dx <= blurRadius; dx++) {
                    let nx = x + dx;
                    let ny = y + dy;
                    
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        let idx = (ny * width + nx) * 4;
                        r += originalData[idx];
                        g += originalData[idx + 1];
                        b += originalData[idx + 2];
                        a += originalData[idx + 3];
                        count++;
                    }
                }
            }
            
            // حساب المتوسط
            let idx = (y * width + x) * 4;
            data[idx] = r / count;
            data[idx + 1] = g / count;
            data[idx + 2] = b / count;
            data[idx + 3] = a / count;
        }
    }
    
    // وضع البيانات المعدلة
    ctx.putImageData(imageData, 0, 0);
    
    return canvas;
}

// ▬▬▬▬▬ تحميل الصورة (الحل الجديد - يعمل على iPhone و Android) ▬▬▬▬▬
download.onclick = function() {
    // عرض loading أثناء المعالجة
    loadingSpinner.style.display = "block";
    
    // استخدام setTimeout للسماح للواجهة بالتحديث
    setTimeout(() => {
        try {
            // 1. إنشاء كانفاس مؤقت جديد بأبعاد الصورة الأصلية
            let tempCanvas = document.createElement('canvas');
            let tempCtx = tempCanvas.getContext('2d');
            tempCanvas.width = img.width;
            tempCanvas.height = img.height;
            
            // 2. رسم الصورة الأصلية بالحجم الكامل
            tempCtx.drawImage(img, 0, 0, img.width, img.height);
            
            // 3. جمع قيم الفلاتر
            let filterValues = {
                saturate: parseFloat(saturate.value),
                contrast: parseFloat(contrast.value),
                brightness: parseFloat(brightness.value),
                sepia: parseFloat(sepia.value),
                grayscale: parseFloat(grayscale.value),
                blur: parseFloat(blur.value),
                hueRotate: parseFloat(hueRotate.value)};
            
            // 4. تطبيق الفلاتر يدوياً (يعمل على iPhone)
            let finalCanvas = applyFiltersToCanvas(tempCanvas, filterValues);
            
            // 5. تحميل الصورة
            download.href = finalCanvas.toDataURL("image/png");
            
            // إخفاء loading
            loadingSpinner.style.display = "none";
            
        } catch(error) {
            console.error("خطأ في معالجة الصورة:", error);
            alert("حدث خطأ في معالجة الصورة. حاول مرة أخرى.");
            loadingSpinner.style.display = "none";
        }
    }, 100);
};

// ▬▬▬▬▬ Undo/Redo ▬▬▬▬▬
undoBtn.onclick = function() {
    if (historyIndex > 0) {
        historyIndex--;
        loadFilterState(filterHistory[historyIndex]);
        updateHistoryButtons();
    }
};

redoBtn.onclick = function() {
    if (historyIndex < filterHistory.length - 1) {
        historyIndex++;
        loadFilterState(filterHistory[historyIndex]);
        updateHistoryButtons();
    }
};