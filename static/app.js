// LabelLogic AI - Interactive Frontend Engine

document.addEventListener('DOMContentLoaded', () => {
    // Utility: Fast client-side image canvas downsizing
    function resizeImageBase64(dataUrl, maxDimension = 800, quality = 0.75) {
        return new Promise((resolve) => {
            if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
                resolve(dataUrl);
                return;
            }
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;
                if (width <= maxDimension && height <= maxDimension && dataUrl.length < 250000) {
                    resolve(dataUrl);
                    return;
                }
                if (width > height) {
                    if (width > maxDimension) {
                        height = Math.round((height * maxDimension) / width);
                        width = maxDimension;
                    }
                } else {
                    if (height > maxDimension) {
                        width = Math.round((width * maxDimension) / height);
                        height = maxDimension;
                    }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = () => resolve(dataUrl);
            img.src = dataUrl;
        });
    }

    // Top Master Mode Switcher Elements
    const masterFoodSwitchBtn = document.getElementById('masterFoodSwitchBtn');
    const masterMedicineSwitchBtn = document.getElementById('masterMedicineSwitchBtn');
    const foodAppWorkspace = document.getElementById('foodAppWorkspace');
    const medicineAppWorkspace = document.getElementById('medicineAppWorkspace');
    const jumpToMedTopBtn = document.getElementById('jumpToMedTopBtn');

    // DOM Elements
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const loadingState = document.getElementById('loadingState');
    const resultContainer = document.getElementById('resultContainer');
    const medicineSaltsResultContainer = document.getElementById('medicineSaltsResultContainer');
    const compareResultContainer = document.getElementById('compareResultContainer');
    const sampleChipsGroup = document.getElementById('sampleChipsGroup');
    const themeToggleBtn = document.getElementById('themeToggleBtn');

    // Dedicated Medicine Elements
    const medicineSearchForm = document.getElementById('medicineSearchForm');
    const medSearchInput = document.getElementById('medSearchInput');
    const medSampleChips = document.querySelectorAll('.med-sample-chip');
    const printMedReportBtn = document.getElementById('printMedReportBtn');
    const copyMedSummaryBtn = document.getElementById('copyMedSummaryBtn');
    
    // Dedicated Medicine Tabs & Upload Elements
    const medTabButtons = document.querySelectorAll('.med-tab-btn');
    const medTabContents = document.querySelectorAll('.med-tab-content');
    const medDropZone = document.getElementById('medDropZone');
    const medFileInput = document.getElementById('medFileInput');
    const medBrowseBtn = document.getElementById('medBrowseBtn');
    const medPreviewContainer = document.getElementById('medPreviewContainer');
    const medImagePreview = document.getElementById('medImagePreview');
    const medRemoveImgBtn = document.getElementById('medRemoveImgBtn');
    const medAnalyzeImgBtn = document.getElementById('medAnalyzeImgBtn');
    const medImageNameHint = document.getElementById('medImageNameHint');
    const medCameraBtn = document.getElementById('medCameraBtn');
    const medCameraPanel = document.getElementById('medCameraPanel');
    const medCameraVideo = document.getElementById('medCameraVideo');
    const medCaptureBtn = document.getElementById('medCaptureBtn');
    const medCloseCameraBtn = document.getElementById('medCloseCameraBtn');
    const medAnalyzeCustomBtn = document.getElementById('medAnalyzeCustomBtn');
    const medCustomName = document.getElementById('medCustomName');
    const medCustomForm = document.getElementById('medCustomForm');
    const medCustomSaltsText = document.getElementById('medCustomSaltsText');
    
    // Scan Tab Elements
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const browseBtn = document.getElementById('browseBtn');
    const previewContainer = document.getElementById('previewContainer');
    const imagePreview = document.getElementById('imagePreview');
    const removeImgBtn = document.getElementById('removeImgBtn');
    const analyzeImgBtn = document.getElementById('analyzeImgBtn');
    const imageNameHint = document.getElementById('imageNameHint');
    const cameraBtn = document.getElementById('cameraBtn');
    const cameraPanel = document.getElementById('cameraPanel');
    const cameraVideo = document.getElementById('cameraVideo');
    const captureBtn = document.getElementById('captureBtn');
    const closeCameraBtn = document.getElementById('closeCameraBtn');
    
    // Custom Text Tab Elements
    const analyzeCustomBtn = document.getElementById('analyzeCustomBtn');
    const customProductName = document.getElementById('customProductName');
    const customProductType = document.getElementById('customProductType');
    const customIngredientsText = document.getElementById('customIngredientsText');

    // Barcode Tab Elements
    const barcodeInput = document.getElementById('barcodeInput');
    const barcodeLookupBtn = document.getElementById('barcodeLookupBtn');
    const barcodeAnalyzeBtn = document.getElementById('barcodeAnalyzeBtn');
    const barcodeFileInput = document.getElementById('barcodeFileInput');
    const barcodeBrowseBtn = document.getElementById('barcodeBrowseBtn');
    const barcodeLookupResult = document.getElementById('barcodeLookupResult');
    const barcodeProductImg = document.getElementById('barcodeProductImg');
    const barcodeProductName = document.getElementById('barcodeProductName');
    const barcodeProductBrand = document.getElementById('barcodeProductBrand');
    const barcodeProductCategory = document.getElementById('barcodeProductCategory');
    const barcodeProductBarcode = document.getElementById('barcodeProductBarcode');
    const barcodeNutriRow = document.getElementById('barcodeNutriRow');
    const barcodeIngredients = document.getElementById('barcodeIngredients');
    const barcodeRunFullAnalysis = document.getElementById('barcodeRunFullAnalysis');
    const barcodeChips = document.querySelectorAll('.barcode-chip');
    
    // Compare Tab Elements
    const runCompareBtn = document.getElementById('runCompareBtn');
    const compareP1 = document.getElementById('compareP1');
    const compareP2 = document.getElementById('compareP2');

    // Utility & Print Elements
    const printReportBtn = document.getElementById('printReportBtn');
    const copySummaryBtn = document.getElementById('copySummaryBtn');

    let currentAnalysisData = null;
    let currentMedicineData = null;
    let uploadedImageBase64 = null;
    let medUploadedImageBase64 = null;
    let cameraStream = null;
    let medCameraStream = null;
    let currentBarcodeProductData = null;
    let activeAppMode = 'food'; // 'food' | 'medicine'

    // --- Master Mode Switcher ---
    function switchAppMode(mode) {
        activeAppMode = mode;
        if (mode === 'medicine') {
            if (masterMedicineSwitchBtn) masterMedicineSwitchBtn.classList.add('active');
            if (masterFoodSwitchBtn) masterFoodSwitchBtn.classList.remove('active');
            if (medicineAppWorkspace) medicineAppWorkspace.style.display = 'block';
            if (foodAppWorkspace) foodAppWorkspace.style.display = 'none';
            if (resultContainer) resultContainer.style.display = 'none';
            if (currentMedicineData && medicineSaltsResultContainer) {
                medicineSaltsResultContainer.style.display = 'block';
            }
        } else {
            if (masterFoodSwitchBtn) masterFoodSwitchBtn.classList.add('active');
            if (masterMedicineSwitchBtn) masterMedicineSwitchBtn.classList.remove('active');
            if (foodAppWorkspace) foodAppWorkspace.style.display = 'block';
            if (medicineAppWorkspace) medicineAppWorkspace.style.display = 'none';
            if (medicineSaltsResultContainer) medicineSaltsResultContainer.style.display = 'none';
            if (currentAnalysisData && resultContainer) {
                resultContainer.style.display = 'block';
            }
        }
    }

    if (masterFoodSwitchBtn) {
        masterFoodSwitchBtn.addEventListener('click', () => switchAppMode('food'));
    }
    if (masterMedicineSwitchBtn) {
        masterMedicineSwitchBtn.addEventListener('click', () => switchAppMode('medicine'));
    }
    if (jumpToMedTopBtn) {
        jumpToMedTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            switchAppMode('medicine');
            if (medSearchInput) medSearchInput.focus();
        });
    }

    // --- Tab Switching (Within Food Workspace) ---
    function switchTab(tabId) {
        tabButtons.forEach(b => {
            if (b.getAttribute('data-tab') === tabId) {
                b.classList.add('active');
            } else {
                b.classList.remove('active');
            }
        });
        tabContents.forEach(c => {
            if (c.id === tabId) {
                c.classList.add('active');
            } else {
                c.classList.remove('active');
            }
        });
    }

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTabId = btn.getAttribute('data-tab');
            switchTab(targetTabId);
        });
    });

    // --- Medicine Workspace Tab Switching ---
    function switchMedTab(tabId) {
        medTabButtons.forEach(b => {
            if (b.getAttribute('data-med-tab') === tabId) {
                b.classList.add('active');
            } else {
                b.classList.remove('active');
            }
        });
        medTabContents.forEach(c => {
            if (c.id === tabId) {
                c.classList.add('active');
                c.style.display = 'block';
            } else {
                c.classList.remove('active');
                c.style.display = 'none';
            }
        });
    }

    medTabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTabId = btn.getAttribute('data-med-tab');
            switchMedTab(targetTabId);
        });
    });

    // --- Theme Toggle ---
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const icon = themeToggleBtn.querySelector('i');
        if (document.body.classList.contains('light-theme')) {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
    });

    // --- Sample Food Chips Click ---
    document.querySelectorAll('.chip-item:not(.med-sample-chip):not(.barcode-chip)').forEach(chip => {
        chip.addEventListener('click', () => {
            const query = chip.getAttribute('data-query');
            if (searchInput) searchInput.value = query;
            triggerAnalysis(query);
        });
    });

    // --- Medicine Sample Chips Click ---
    medSampleChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const query = chip.getAttribute('data-query');
            if (medSearchInput) medSearchInput.value = query;
            triggerMedicineSearch(query);
        });
    });

    // --- General Search Form Submit & Button Click ---
    if (searchForm) {
        const handleSearchSubmit = (e) => {
            if (e) e.preventDefault();
            const query = searchInput ? searchInput.value.trim() : '';
            if (query) {
                triggerAnalysis(query);
            }
        };
        searchForm.addEventListener('submit', handleSearchSubmit);

        const searchBtn = searchForm.querySelector('.search-btn');
        if (searchBtn) {
            searchBtn.addEventListener('click', handleSearchSubmit);
        }
    }

    // --- Medicine Search Form Submit & Button Click ---
    if (medicineSearchForm) {
        const handleMedSubmit = (e) => {
            if (e) e.preventDefault();
            const query = medSearchInput ? medSearchInput.value.trim() : '';
            if (query) {
                triggerMedicineSearch(query);
            }
        };
        medicineSearchForm.addEventListener('submit', handleMedSubmit);

        const medSearchBtn = medicineSearchForm.querySelector('.pharma-search-btn');
        if (medSearchBtn) {
            medSearchBtn.addEventListener('click', handleMedSubmit);
        }
    }

    // --- Custom Ingredients Submit ---
    if (analyzeCustomBtn) {
        analyzeCustomBtn.addEventListener('click', () => {
            const text = customIngredientsText.value.trim();
            const name = customProductName.value.trim();
            const pType = customProductType.value;

            if (!text) {
                alert('Please paste or type ingredient list or nutrition facts.');
                return;
            }

            const combinedQuery = name ? `${name} (Ingredients: ${text})` : text;
            triggerAnalysis(combinedQuery, pType);
        });
    }

    // --- Medicine Custom Composition Submit ---
    if (medAnalyzeCustomBtn) {
        medAnalyzeCustomBtn.addEventListener('click', () => {
            const salts = medCustomSaltsText ? medCustomSaltsText.value.trim() : '';
            const name = medCustomName ? medCustomName.value.trim() : '';
            const form = medCustomForm ? medCustomForm.value : 'Tablet';

            if (!salts && !name) {
                alert('Please paste medicine active salts formulation or enter medicine name.');
                return;
            }

            const fullQuery = name ? `${name} (${form}, Composition: ${salts})` : `Medicine (${form}, Composition: ${salts})`;
            triggerMedicineSearch(fullQuery);
        });
    }

    // --- Compare Submit ---
    if (runCompareBtn) {
        runCompareBtn.addEventListener('click', () => {
            const p1 = compareP1.value.trim();
            const p2 = compareP2.value.trim();
            if (!p1 || !p2) {
                alert('Please enter both product names to compare.');
                return;
            }
            triggerComparison(p1, p2);
        });
    }

    // --- Food File Drop & Upload Logic ---
    if (browseBtn && fileInput) {
        browseBtn.addEventListener('click', () => fileInput.click());
    }
    if (dropZone && fileInput) {
        dropZone.addEventListener('click', (e) => {
            if (e.target !== removeImgBtn && e.target !== analyzeImgBtn && e.target !== imageNameHint && e.target !== cameraBtn && e.target !== captureBtn && e.target !== closeCameraBtn && (!previewContainer || !previewContainer.contains(e.target)) && (!cameraPanel || !cameraPanel.contains(e.target))) {
                fileInput.click();
            }
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.classList.add('dragover');
            });
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.classList.remove('dragover');
            });
        });

        dropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length > 0) {
                handleImageFile(files[0]);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleImageFile(e.target.files[0]);
            }
        });
    }

    function handleImageFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please upload a valid image file (PNG, JPG, WEBP).');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            setFoodImagePreview(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    function setFoodImagePreview(dataUrl) {
        uploadedImageBase64 = dataUrl;
        if (imagePreview) imagePreview.src = dataUrl;
        const content = dropZone.querySelector('.drop-zone-content');
        if (content) content.style.display = 'none';
        if (previewContainer) previewContainer.style.display = 'flex';
    }

    if (removeImgBtn) {
        removeImgBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (fileInput) fileInput.value = '';
            uploadedImageBase64 = null;
            if (imagePreview) imagePreview.src = '';
            if (previewContainer) previewContainer.style.display = 'none';
            const content = dropZone.querySelector('.drop-zone-content');
            if (content) content.style.display = 'block';
        });
    }

    if (analyzeImgBtn) {
        analyzeImgBtn.addEventListener('click', () => {
            if (!uploadedImageBase64) {
                alert('Please upload or drop a food packaging / label photo first.');
                return;
            }
            const hint = imageNameHint ? imageNameHint.value.trim() : '';
            triggerImageAnalysis(uploadedImageBase64, 'food', hint);
        });
    }

    // --- Medicine File Drop & Upload Logic ---
    if (medBrowseBtn && medFileInput) {
        medBrowseBtn.addEventListener('click', () => medFileInput.click());
    }
    if (medDropZone && medFileInput) {
        medDropZone.addEventListener('click', (e) => {
            if (e.target !== medRemoveImgBtn && e.target !== medAnalyzeImgBtn && e.target !== medImageNameHint && e.target !== medCameraBtn && e.target !== medCaptureBtn && e.target !== medCloseCameraBtn && (!medPreviewContainer || !medPreviewContainer.contains(e.target)) && (!medCameraPanel || !medCameraPanel.contains(e.target))) {
                medFileInput.click();
            }
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            medDropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                medDropZone.classList.add('dragover');
            });
        });

        ['dragleave', 'drop'].forEach(eventName => {
            medDropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                medDropZone.classList.remove('dragover');
            });
        });

        medDropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length > 0) {
                handleMedImageFile(files[0]);
            }
        });

        medFileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleMedImageFile(e.target.files[0]);
            }
        });
    }

    function handleMedImageFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please upload a valid image file (PNG, JPG, WEBP).');
            return;
        }
        const reader = new FileReader();
        reader.onload = async (e) => {
            const resized = await resizeImageBase64(e.target.result);
            setMedicineImagePreview(resized);
        };
        reader.readAsDataURL(file);
    }

    function setMedicineImagePreview(dataUrl) {
        medUploadedImageBase64 = dataUrl;
        if (medImagePreview) medImagePreview.src = dataUrl;
        const content = medDropZone.querySelector('.drop-zone-content');
        if (content) content.style.display = 'none';
        if (medPreviewContainer) medPreviewContainer.style.display = 'flex';
    }

    function stopCamera(stream, video, panel) {
        if (stream) stream.getTracks().forEach(track => track.stop());
        if (video) video.srcObject = null;
        if (panel) panel.style.display = 'none';
    }

    async function openCamera(video, panel, setStream) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('Camera access is not supported by this browser. Please choose an image instead.');
            return null;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
                audio: false
            });
            setStream(stream);
            video.srcObject = stream;
            panel.style.display = 'block';
            await video.play();
            return stream;
        } catch (error) {
            console.error('Camera access error:', error);
            alert('Camera access was blocked or unavailable. Please allow camera permission or choose an image.');
            return null;
        }
    }

    function captureCameraImage(video, stream, onCapture) {
        if (!stream || !video.videoWidth || !video.videoHeight) {
            alert('Camera is not ready yet. Please wait a moment and try again.');
            return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
        onCapture(canvas.toDataURL('image/jpeg', 0.9));
    }

    if (cameraBtn) cameraBtn.addEventListener('click', () => openCamera(cameraVideo, cameraPanel, stream => { cameraStream = stream; }));
    if (closeCameraBtn) closeCameraBtn.addEventListener('click', () => {
        stopCamera(cameraStream, cameraVideo, cameraPanel);
        cameraStream = null;
    });
    if (captureBtn) captureBtn.addEventListener('click', () => {
        captureCameraImage(cameraVideo, cameraStream, image => {
            setFoodImagePreview(image);
            stopCamera(cameraStream, cameraVideo, cameraPanel);
            cameraStream = null;
        });
    });

    if (medCameraBtn) medCameraBtn.addEventListener('click', () => openCamera(medCameraVideo, medCameraPanel, stream => { medCameraStream = stream; }));
    if (medCloseCameraBtn) medCloseCameraBtn.addEventListener('click', () => {
        stopCamera(medCameraStream, medCameraVideo, medCameraPanel);
        medCameraStream = null;
    });
    if (medCaptureBtn) medCaptureBtn.addEventListener('click', () => {
        captureCameraImage(medCameraVideo, medCameraStream, image => {
            setMedicineImagePreview(image);
            stopCamera(medCameraStream, medCameraVideo, medCameraPanel);
            medCameraStream = null;
        });
    });

    if (medRemoveImgBtn) {
        medRemoveImgBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (medFileInput) medFileInput.value = '';
            medUploadedImageBase64 = null;
            if (medImagePreview) medImagePreview.src = '';
            if (medPreviewContainer) medPreviewContainer.style.display = 'none';
            const content = medDropZone.querySelector('.drop-zone-content');
            if (content) content.style.display = 'block';
        });
    }

    if (medAnalyzeImgBtn) {
        medAnalyzeImgBtn.addEventListener('click', () => {
            if (!medUploadedImageBase64) {
                alert('Please upload or drop a medicine packaging / strip photo first.');
                return;
            }
            const hint = medImageNameHint ? medImageNameHint.value.trim() : '';
            triggerImageAnalysis(medUploadedImageBase64, 'medicine', hint);
        });
    }

    // --- Barcode Tab Handlers ---
    barcodeChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const bc = chip.getAttribute('data-barcode');
            if (bc && barcodeInput) {
                barcodeInput.value = bc;
                handleBarcodeLookup(bc);
            }
        });
    });

    if (barcodeLookupBtn) {
        barcodeLookupBtn.addEventListener('click', () => {
            const bc = barcodeInput.value.trim();
            if (!bc) {
                alert('Please enter a barcode number.');
                return;
            }
            handleBarcodeLookup(bc);
        });
    }

    if (barcodeAnalyzeBtn) {
        barcodeAnalyzeBtn.addEventListener('click', () => {
            const bc = barcodeInput.value.trim();
            if (!bc) {
                alert('Please enter a barcode number.');
                return;
            }
            triggerBarcodeAnalysis(bc);
        });
    }

    if (barcodeBrowseBtn && barcodeFileInput) {
        barcodeBrowseBtn.addEventListener('click', () => {
            barcodeFileInput.click();
        });

        barcodeFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const b64 = event.target.result;
                handleBarcodeImageUpload(b64);
            };
            reader.readAsDataURL(file);
        });
    }

    if (barcodeRunFullAnalysis) {
        barcodeRunFullAnalysis.addEventListener('click', () => {
            if (currentBarcodeProductData && currentBarcodeProductData.barcode) {
                triggerBarcodeAnalysis(currentBarcodeProductData.barcode);
            }
        });
    }

    if (barcodeInput) {
        barcodeInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const bc = barcodeInput.value.trim();
                if (bc) handleBarcodeLookup(bc);
            }
        });
    }

    async function handleBarcodeLookup(barcode) {
        showLoading(true);
        barcodeLookupResult.style.display = 'none';

        try {
            const response = await fetch('/api/barcode/lookup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ barcode: barcode })
            });

            const res = await response.json();
            if (res.status === 'success') {
                currentBarcodeProductData = res.data;
                renderBarcodePreview(res.data);
            } else {
                alert(res.message || `Barcode ${barcode} not found in database.`);
            }
        } catch (error) {
            console.error('Barcode lookup error:', error);
            alert('Failed to lookup barcode: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    async function handleBarcodeImageUpload(base64Image) {
        showLoading(true);
        barcodeLookupResult.style.display = 'none';

        try {
            const response = await fetch('/api/barcode/lookup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: base64Image })
            });

            const res = await response.json();
            if (res.status === 'success') {
                currentBarcodeProductData = res.data;
                if (barcodeInput) barcodeInput.value = res.data.barcode || '';
                renderBarcodePreview(res.data);
            } else {
                alert(res.message || 'Could not decode barcode from image.');
            }
        } catch (error) {
            console.error('Barcode image decode error:', error);
            alert('Failed to decode barcode from image: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    function renderBarcodePreview(data) {
        if (!barcodeLookupResult) return;

        barcodeProductName.textContent = data.product_name || 'Unknown Product';
        barcodeProductBrand.innerHTML = `<i class="fa-solid fa-tag"></i> ${data.brand || 'Brand N/A'}`;
        barcodeProductCategory.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${data.categories ? data.categories.split(',')[0] : 'Packaged Goods'}`;
        barcodeProductBarcode.innerHTML = `<i class="fa-solid fa-barcode"></i> ${data.barcode}`;

        if (data.image_url) {
            barcodeProductImg.src = data.image_url;
            barcodeProductImg.style.display = 'block';
        } else {
            barcodeProductImg.style.display = 'none';
        }

        // Nutrition Pills
        barcodeNutriRow.innerHTML = '';
        const nutri = data.nutrition_per_100g || {};
        if (nutri.energy_kcal) {
            barcodeNutriRow.innerHTML += `<span class="barcode-nutri-chip">⚡ ${nutri.energy_kcal} kcal/100g</span>`;
        }
        if (nutri.sugars_g) {
            barcodeNutriRow.innerHTML += `<span class="barcode-nutri-chip" style="background: rgba(236,72,153,0.15); color: #f472b6; border-color: rgba(236,72,153,0.3);">🍬 Sugar: ${nutri.sugars_g}g</span>`;
        }
        if (nutri.fat_g) {
            barcodeNutriRow.innerHTML += `<span class="barcode-nutri-chip">🧈 Fat: ${nutri.fat_g}g</span>`;
        }
        if (nutri.salt_g || nutri.sodium_mg) {
            barcodeNutriRow.innerHTML += `<span class="barcode-nutri-chip">🧂 Salt: ${nutri.salt_g || (nutri.sodium_mg + 'mg')}</span>`;
        }
        if (data.nutriscore_grade) {
            barcodeNutriRow.innerHTML += `<span class="barcode-nutri-chip" style="background: rgba(16,185,129,0.15); color: #34d399;">Nutri-Score: ${data.nutriscore_grade}</span>`;
        }

        // Ingredients
        if (data.ingredients_text) {
            barcodeIngredients.textContent = 'Ingredients: ' + data.ingredients_text;
            barcodeIngredients.style.display = 'block';
        } else {
            barcodeIngredients.style.display = 'none';
        }

        barcodeLookupResult.style.display = 'block';
        barcodeLookupResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    async function triggerBarcodeAnalysis(barcode) {
        showLoading(true);
        resultContainer.style.display = 'none';
        compareResultContainer.style.display = 'none';

        try {
            const response = await fetch('/api/barcode/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ barcode: barcode })
            });

            const res = await response.json();
            if (res.status === 'success') {
                currentAnalysisData = res.data;
                renderProductAnalysis(res.data);
            } else {
                alert('Analysis error: ' + (res.message || 'Unknown error occurred.'));
            }
        } catch (error) {
            console.error('Barcode analyze error:', error);
            alert('Failed to analyze barcode: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    // --- Core API Callers ---
    async function triggerImageAnalysis(imageBase64, mode = 'auto', hint = '') {
        const loadingMsg = mode === 'medicine' 
            ? "AI Vision is scanning medicine packaging & detecting active chemical salts..."
            : "AI Vision is reading packaging text & analyzing nutritional safety...";
        showLoading(true, loadingMsg);
        
        if (resultContainer) resultContainer.style.display = 'none';
        if (medicineSaltsResultContainer) medicineSaltsResultContainer.style.display = 'none';
        if (compareResultContainer) compareResultContainer.style.display = 'none';

        try {
            let resizedImage = imageBase64;
            if (typeof resizeImageBase64 === 'function') {
                try {
                    resizedImage = await resizeImageBase64(imageBase64, 800, 0.75);
                } catch (e) {
                    console.warn('Canvas resize fallback active:', e);
                }
            }
            const response = await fetch('/api/image/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    image: resizedImage,
                    mode: mode,
                    hint: hint
                })
            });

            const res = await response.json();
            if (res.status === 'success') {
                const data = res.data;
                if (data.product_type === 'medicine_salts_report' || mode === 'medicine') {
                    currentMedicineData = data;
                    switchAppMode('medicine');
                    renderMedicineSaltsResult(data);
                } else {
                    currentAnalysisData = data;
                    switchAppMode('food');
                    renderProductAnalysis(data);
                }
            } else {
                alert('AI Image Analysis error: ' + (res.message || 'Could not analyze uploaded image.'));
            }
        } catch (error) {
            console.error('Image analysis error:', error);
            alert('Failed to analyze image: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    async function triggerMedicineSearch(query) {
        showLoading(true, "Searching active medicine salts & analyzing side effects...");
        if (resultContainer) resultContainer.style.display = 'none';
        if (medicineSaltsResultContainer) medicineSaltsResultContainer.style.display = 'none';
        if (compareResultContainer) compareResultContainer.style.display = 'none';

        try {
            const response = await fetch('/api/medicine/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: query })
            });

            const res = await response.json();
            if (res.status === 'success') {
                currentMedicineData = res.data;
                renderMedicineSaltsResult(res.data);
            } else {
                alert('Medicine search error: ' + (res.message || 'Unknown error occurred.'));
            }
        } catch (error) {
            console.error('Medicine search fetch error:', error);
            alert('Failed to connect to LabelLogic AI server: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    async function triggerAnalysis(query, productType = null, imageDesc = null) {
        showLoading(true, "Reviewing ingredients, nutrition & chemical safety...");
        if (resultContainer) resultContainer.style.display = 'none';
        if (medicineSaltsResultContainer) medicineSaltsResultContainer.style.display = 'none';
        if (compareResultContainer) compareResultContainer.style.display = 'none';

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: query,
                    type: productType,
                    image_description: imageDesc
                })
            });

            const res = await response.json();
            if (res.status === 'success') {
                currentAnalysisData = res.data;
                if (res.data.product_type === 'medicine_salts_report') {
                    currentMedicineData = res.data;
                    renderMedicineSaltsResult(res.data);
                } else {
                    renderProductAnalysis(res.data);
                }
            } else {
                alert('Analysis error: ' + (res.message || 'Unknown error occurred.'));
            }
        } catch (error) {
            console.error('Fetch error:', error);
            alert('Failed to connect to LabelLogic AI server: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    async function triggerComparison(p1, p2) {
        showLoading(true, "Comparing both items side by side...");
        if (resultContainer) resultContainer.style.display = 'none';
        if (medicineSaltsResultContainer) medicineSaltsResultContainer.style.display = 'none';
        if (compareResultContainer) compareResultContainer.style.display = 'none';

        try {
            const response = await fetch('/api/compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product_1: p1,
                    product_2: p2
                })
            });

            const res = await response.json();
            if (res.status === 'success') {
                renderComparisonResult(res.data);
            } else {
                alert('Comparison error: ' + (res.message || 'Unknown error occurred.'));
            }
        } catch (error) {
            console.error('Comparison error:', error);
            alert('Failed to connect to LabelLogic AI server: ' + error.message);
        } finally {
            showLoading(false);
        }
    }

    function showLoading(isLoading, customTitle = null) {
        if (isLoading) {
            if (typeof stopQuickTTS === 'function') stopQuickTTS();
            if (typeof setAppBackgroundState === 'function') setAppBackgroundState('searching');
        }
        const loadingState = document.getElementById('loadingState');
        const medLoadingState = document.getElementById('medLoadingState');

        if (loadingState) {
            loadingState.style.display = isLoading ? 'block' : 'none';
            if (isLoading && customTitle) {
                const titleElem = loadingState.querySelector('.loading-title');
                if (titleElem) titleElem.textContent = customTitle;
            }
        }
        if (medLoadingState) {
            medLoadingState.style.display = isLoading ? 'block' : 'none';
            if (isLoading && customTitle) {
                const titleElem = medLoadingState.querySelector('.loading-title');
                if (titleElem) titleElem.textContent = customTitle;
            }
        }
        if (isLoading) {
            const activeLoader = activeAppMode === 'medicine' ? (medLoadingState || loadingState) : (loadingState || medLoadingState);
            if (activeLoader) {
                activeLoader.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }

    // --- Reading Mode & Quick Summary Dashboard (Senior-Friendly) ---
    let currentReadingViewMode = localStorage.getItem('labellogic_reading_mode') || 'quick'; // 'quick' | 'detailed'

    function setReadingViewMode(mode) {
        currentReadingViewMode = mode;
        localStorage.setItem('labellogic_reading_mode', mode);

        // Update Food View Switcher Buttons
        const foodQuickBtn = document.getElementById('foodViewQuickBtn');
        const foodDetailedBtn = document.getElementById('foodViewDetailedBtn');
        const foodQuickView = document.getElementById('foodQuickSummaryView');
        const foodDetailedView = document.getElementById('foodDetailedView');

        if (foodQuickBtn && foodDetailedBtn) {
            if (mode === 'quick') {
                foodQuickBtn.classList.add('active');
                foodDetailedBtn.classList.remove('active');
                if (foodQuickView) foodQuickView.style.display = 'block';
                if (foodDetailedView) foodDetailedView.style.display = 'none';
            } else {
                foodDetailedBtn.classList.add('active');
                foodQuickBtn.classList.remove('active');
                if (foodQuickView) foodQuickView.style.display = 'none';
                if (foodDetailedView) foodDetailedView.style.display = 'block';
            }
        }

        // Update Medicine View Switcher Buttons
        const medQuickBtn = document.getElementById('medViewQuickBtn');
        const medDetailedBtn = document.getElementById('medViewDetailedBtn');
        const medQuickView = document.getElementById('medQuickSummaryView');
        const medDetailedView = document.getElementById('medDetailedView');

        if (medQuickBtn && medDetailedBtn) {
            if (mode === 'quick') {
                medQuickBtn.classList.add('active');
                medDetailedBtn.classList.remove('active');
                if (medQuickView) medQuickView.style.display = 'block';
                if (medDetailedView) medDetailedView.style.display = 'none';
            } else {
                medDetailedBtn.classList.add('active');
                medQuickBtn.classList.remove('active');
                if (medQuickView) medQuickView.style.display = 'none';
                if (medDetailedView) medDetailedView.style.display = 'block';
            }
        }
    }

    // Attach click listeners to view mode switcher buttons
    const foodViewQuickBtn = document.getElementById('foodViewQuickBtn');
    const foodViewDetailedBtn = document.getElementById('foodViewDetailedBtn');
    const medViewQuickBtn = document.getElementById('medViewQuickBtn');
    const medViewDetailedBtn = document.getElementById('medViewDetailedBtn');

    if (foodViewQuickBtn) foodViewQuickBtn.addEventListener('click', () => setReadingViewMode('quick'));
    if (foodViewDetailedBtn) foodViewDetailedBtn.addEventListener('click', () => setReadingViewMode('detailed'));
    if (medViewQuickBtn) medViewQuickBtn.addEventListener('click', () => setReadingViewMode('quick'));
    if (medViewDetailedBtn) medViewDetailedBtn.addEventListener('click', () => setReadingViewMode('detailed'));

    function renderQuickSummary(data, targetPrefix) {
        const qs = data.quick_summary || {};
        const isMed = (targetPrefix === 'med');

        // Elements
        const dangerBanner = document.getElementById(`${targetPrefix}DangerBanner`);
        const dangerText = document.getElementById(`${targetPrefix}DangerBannerText`);
        const verdictBanner = document.getElementById(`${targetPrefix}QuickVerdictBanner`);
        const verdictIcon = document.getElementById(`${targetPrefix}QuickVerdictIcon`);
        const verdictTitle = document.getElementById(`${targetPrefix}QuickVerdictTitle`);
        const canConsumeText = document.getElementById(`${targetPrefix}QuickCanConsumeText`);
        const risksList = document.getElementById(`${targetPrefix}QuickRisksList`);
        const interactionsList = document.getElementById(`${targetPrefix}QuickInteractionsList`);

        // 1. Urgent Danger Alert Banner (Strictly reserved for genuine acute hazards/Schedule Rx)
        const verdictLevel = (qs.verdict_level || 'caution').toLowerCase();
        const isDanger = (verdictLevel === 'danger' || (qs.is_dangerous && isMed));

        if (dangerBanner && dangerText) {
            if (isDanger && qs.instant_warning) {
                dangerText.textContent = qs.instant_warning || (isMed ? "High risk clinical medication warnings detected!" : "Critical food hazard warning detected!");
                dangerBanner.style.display = 'flex';
            } else {
                dangerBanner.style.display = 'none';
            }
        }

        // 2. Verdict Banner (Color Graded)
        if (verdictBanner && verdictTitle && verdictIcon) {
            verdictBanner.className = 'quick-verdict-banner';
            if (verdictLevel.includes('danger') || verdictLevel.includes('hazard')) {
                verdictBanner.classList.add('verdict-danger');
                verdictIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
                verdictTitle.textContent = qs.verdict || (isMed ? 'DO NOT TAKE / CLINICAL SUPERVISION' : 'DO NOT EAT / HEALTH HAZARD');
            } else if (verdictLevel.includes('caution') || verdictLevel.includes('warn') || verdictLevel.includes('mod')) {
                verdictBanner.classList.add('verdict-caution');
                verdictIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
                verdictTitle.textContent = qs.verdict || (isMed ? 'TAKE WITH CAUTION' : 'SAFE IN MODERATION / OCCASIONAL SNACK');
            } else {
                verdictBanner.classList.add('verdict-safe');
                verdictIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
                verdictTitle.textContent = qs.verdict || (isMed ? 'SAFE TO TAKE' : 'SAFE TO EAT');
            }
        }

        // 3. Can I Consume / Take Text
        if (canConsumeText) {
            canConsumeText.textContent = qs.can_consume_text || data.summary_verdict || 'General safety checks completed.';
        }

        // 4. Key Side Effects & Risks
        if (risksList) {
            risksList.innerHTML = '';
            const risks = qs.key_side_effects || [];
            if (risks.length === 0) {
                risksList.innerHTML = '<li><i class="fa-solid fa-check" style="color: #34d399;"></i> Safe for standard use with no high-risk additives noted.</li>';
            } else {
                risks.forEach(risk => {
                    const li = document.createElement('li');
                    li.innerHTML = `<i class="fa-solid fa-circle-exclamation" style="color: #fbbf24;"></i> <span>${risk}</span>`;
                    risksList.appendChild(li);
                });
            }
        }

        // 5. Foods / Meds to Avoid (Interactions)
        if (interactionsList) {
            interactionsList.innerHTML = '';
            const inters = qs.interactions_to_avoid || [];
            if (inters.length === 0) {
                interactionsList.innerHTML = '<li><i class="fa-solid fa-circle-check" style="color: #34d399;"></i> No direct food or medicine interactions reported.</li>';
            } else {
                inters.forEach(item => {
                    const li = document.createElement('li');
                    li.innerHTML = `<i class="fa-solid fa-ban" style="color: #fb7185;"></i> <span>${item}</span>`;
                    interactionsList.appendChild(li);
                });
            }
        }

        // 6. Voice Safety Assistant / Text-To-Speech (Hindi & English)
        setupQuickTTS(data, targetPrefix);

        // 7. Age-Group Consumption & Tolerance Guide (Quick View)
        renderQuickAgeTolerance(data, targetPrefix);

        // 8. Dynamic Grade-Adaptive Ambient Background Glow
        applyGradeThemeBackground(data.overall_grade, Boolean(data.is_toxic_hazard || data.product_type === 'non_edible_hazard'));
    }

    // --- Dynamic Multi-State Background Engine & Spotlight Manager ---
    function setAppBackgroundState(state = 'idle') {
        const body = document.body;
        if (!body) return;
        if (state === 'searching') {
            body.classList.remove('theme-grade-a', 'theme-grade-b', 'theme-grade-c', 'theme-grade-d', 'theme-grade-e', 'theme-grade-f', 'theme-grade-toxic', 'state-idle', 'result-active');
            body.classList.add('state-searching');
        } else if (state === 'idle') {
            body.classList.remove('state-searching', 'theme-grade-a', 'theme-grade-b', 'theme-grade-c', 'theme-grade-d', 'theme-grade-e', 'theme-grade-f', 'theme-grade-toxic', 'result-active');
            body.classList.add('state-idle');
        }
    }

    function applyGradeThemeBackground(gradeStr, isToxicHazard = false) {
        const body = document.body;
        if (!body) return;
        body.classList.remove('state-searching', 'state-idle', 'theme-grade-a', 'theme-grade-b', 'theme-grade-c', 'theme-grade-d', 'theme-grade-e', 'theme-grade-f', 'theme-grade-toxic');
        body.classList.add('result-active');

        if (isToxicHazard) {
            body.classList.add('theme-grade-toxic');
            return;
        }

        const g = String(gradeStr || 'C').trim().toUpperCase();
        if (g.includes('A')) {
            body.classList.add('theme-grade-a');
        } else if (g.includes('B')) {
            body.classList.add('theme-grade-b');
        } else if (g.includes('C')) {
            body.classList.add('theme-grade-c');
        } else if (g.includes('D')) {
            body.classList.add('theme-grade-d');
        } else if (g.includes('E')) {
            body.classList.add('theme-grade-e');
        } else if (g.includes('F')) {
            body.classList.add('theme-grade-f');
        } else {
            body.classList.add('theme-grade-c');
        }
    }

    // --- Age-Group Tolerance Renderer (Quick View) ---
    function renderQuickAgeTolerance(data, targetPrefix) {
        const grid = document.getElementById(`${targetPrefix}QuickAgeGrid`);
        if (!grid) return;
        grid.innerHTML = '';

        const ageData = data.age_group_tolerance || {};
        const ageKeys = [
            { key: 'children', label: 'Children (1-12y)', icon: 'fa-solid fa-child-reaching' },
            { key: 'teens', label: 'Teens & Youth (13-25y)', icon: 'fa-solid fa-person-running' },
            { key: 'adults', label: 'Adults (26-59y)', icon: 'fa-solid fa-user-tie' },
            { key: 'seniors', label: 'Seniors (60+y)', icon: 'fa-solid fa-person-cane' }
        ];

        ageKeys.forEach(item => {
            const ageInfo = ageData[item.key] || {
                tolerance_status: 'Standard Intake Tolerance',
                status_level: 'safe',
                portion_advice: 'Consume in standard recommended amounts.',
                impact_summary: 'Normal physiological tolerance.'
            };

            const status = (ageInfo.status_level || 'safe').toLowerCase();
            let badgeClass = 'age-badge-safe';
            let badgeText = 'Safe';
            if (status.includes('avoid') || status.includes('danger') || status.includes('hazard')) {
                badgeClass = 'age-badge-avoid';
                badgeText = 'Limit / Avoid';
            } else if (status.includes('caution') || status.includes('warn') || status.includes('moderate')) {
                badgeClass = 'age-badge-caution';
                badgeText = 'Moderate';
            }

            const div = document.createElement('div');
            div.className = 'age-tolerance-item';
            div.innerHTML = `
                <div class="age-item-header">
                    <span class="age-group-title"><i class="${item.icon}"></i> ${item.label}</span>
                    <span class="age-status-badge ${badgeClass}">${badgeText}</span>
                </div>
                <div class="age-status-text">${ageInfo.tolerance_status || ''}</div>
                <p class="age-portion-advice">${ageInfo.portion_advice || 'Follow standard portion limits.'}</p>
                <div class="age-impact-note">${ageInfo.impact_summary || ''}</div>
            `;
            grid.appendChild(div);
        });
    }

    // --- Detailed Age-Group Tolerance & Metabolic Matrix Renderer ---
    function renderDetailedAgeMatrix(data, targetContainerId) {
        const grid = document.getElementById(targetContainerId);
        if (!grid) return;
        grid.innerHTML = '';

        const ageData = data.age_group_tolerance || {};
        const ageKeys = [
            { key: 'children', label: 'Pediatric & Children (1 - 12 Years)', icon: 'fa-solid fa-child-reaching' },
            { key: 'teens', label: 'Teens & Young Adults (13 - 25 Years)', icon: 'fa-solid fa-person-running' },
            { key: 'adults', label: 'Working Adults (26 - 59 Years)', icon: 'fa-solid fa-user-tie' },
            { key: 'seniors', label: 'Seniors & Geriatric (60+ Years)', icon: 'fa-solid fa-person-cane' }
        ];

        ageKeys.forEach(item => {
            const ageInfo = ageData[item.key] || {
                tolerance_status: 'Standard Intake Tolerance',
                status_level: 'safe',
                portion_advice: 'Consume in accordance with standard dietary needs.',
                impact_summary: 'Normal metabolic processing without acute sensitivities.'
            };

            const status = (ageInfo.status_level || 'safe').toLowerCase();
            let badgeClass = 'age-badge-safe';
            let badgeText = 'WELL TOLERATED';
            if (status.includes('avoid') || status.includes('danger') || status.includes('hazard')) {
                badgeClass = 'age-badge-avoid';
                badgeText = 'STRICT CAUTION / AVOID';
            } else if (status.includes('caution') || status.includes('warn') || status.includes('moderate')) {
                badgeClass = 'age-badge-caution';
                badgeText = 'MODERATE / CAUTION';
            }

            const card = document.createElement('div');
            card.className = 'detailed-age-card';
            card.innerHTML = `
                <div class="detailed-age-card-header">
                    <span class="detailed-age-title"><i class="${item.icon}"></i> ${item.label}</span>
                    <span class="age-status-badge ${badgeClass}">${badgeText}</span>
                </div>
                <div class="detailed-age-section">
                    <strong>Tolerance Level & Clinical Classification</strong>
                    <p>${ageInfo.tolerance_status || 'Standard tolerance'}</p>
                </div>
                <div class="detailed-age-section">
                    <strong>Portion & Consumption Frequency Guidance</strong>
                    <p>${ageInfo.portion_advice || 'Follow standard portion limits.'}</p>
                </div>
                <div class="detailed-age-section">
                    <strong>Physiological & Metabolic Impact</strong>
                    <p>${ageInfo.impact_summary || 'Standard physiological processing.'}</p>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // =========================================================================
    // Bilingual Text-To-Speech (TTS) Voice Engine (English & Hindi)
    // =========================================================================
    const ttsState = {
        activeTarget: null, // 'food' | 'med'
        lang: 'en',         // 'en' | 'hi'
        isSpeaking: false,
        activeData: { food: null, med: null }
    };

    function getSpeechScript(data, isMed, lang) {
        if (!data) return '';
        const qs = data.quick_summary || {};
        const pName = data.product_name || data.medicine_name || (isMed ? 'This medicine' : 'This product');
        const verdictLevel = (qs.verdict_level || (qs.is_dangerous ? 'danger' : 'safe')).toLowerCase();
        const canConsume = qs.can_consume_text || data.summary_verdict || '';
        const keyEffects = (qs.key_side_effects || []).filter(e => e && !e.toLowerCase().includes('no severe')).slice(0, 2);
        const interactions = (qs.interactions_to_avoid || []).filter(i => i && !i.toLowerCase().includes('no major') && !i.toLowerCase().includes('no direct')).slice(0, 2);

        if (lang === 'hi') {
            if (qs.tts_summary_hi) return qs.tts_summary_hi;
            const itemHi = isMed ? "दवा" : "उत्पाद";
            const actionHi = isMed ? "लेने" : "खाने";
            let verdictHi = "";
            if (verdictLevel.includes('danger') || verdictLevel.includes('hazard')) {
                verdictHi = `चेतावनी: ${pName} ${actionHi} के लिए सुरक्षित नहीं है!`;
            } else if (verdictLevel.includes('caution') || verdictLevel.includes('warn')) {
                verdictHi = `सावधानी: ${pName} ${itemHi} का सेवन सावधानी से करें।`;
            } else {
                verdictHi = `${pName} ${actionHi} के लिए सुरक्षित है।`;
            }
            let speech = `${verdictHi} ${canConsume}`;
            if (keyEffects.length > 0) {
                speech += ` मुख्य बातें और दुष्प्रभाव: ${keyEffects.join(', ')}।`;
            }
            if (interactions.length > 0) {
                speech += ` इन चीजों के साथ न लें: ${interactions.join(', ')}।`;
            }
            return speech;
        } else {
            if (qs.tts_summary_en) return qs.tts_summary_en;
            const actionEn = isMed ? "take" : "eat";
            let verdictEn = "";
            if (verdictLevel.includes('danger') || verdictLevel.includes('hazard')) {
                verdictEn = `Warning: ${pName} is not safe to ${actionEn}. High risk detected!`;
            } else if (verdictLevel.includes('caution') || verdictLevel.includes('warn')) {
                verdictEn = `Caution: ${pName} should be consumed with caution.`;
            } else {
                verdictEn = `${pName} is safe to ${actionEn}.`;
            }
            let speech = `${verdictEn} ${canConsume}`;
            if (keyEffects.length > 0) {
                speech += ` Key points to know: ${keyEffects.join(', ')}.`;
            }
            if (interactions.length > 0) {
                speech += ` Do not combine with: ${interactions.join(', ')}.`;
            }
            return speech;
        }
    }

    function stopQuickTTS() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        ttsState.isSpeaking = false;
        ttsState.activeTarget = null;
        updateTTSUI('food');
        updateTTSUI('med');
    }

    function updateTTSUI(targetPrefix) {
        const card = document.getElementById(`${targetPrefix}QuickTtsCard`);
        const playBtn = document.getElementById(`${targetPrefix}TtsPlayBtn`);
        const stopBtn = document.getElementById(`${targetPrefix}TtsStopBtn`);
        const eq = document.getElementById(`${targetPrefix}TtsEqualizer`);
        const transcriptEl = document.getElementById(`${targetPrefix}TtsTranscript`);
        const langEnBtn = document.getElementById(`${targetPrefix}TtsLangEn`);
        const langHiBtn = document.getElementById(`${targetPrefix}TtsLangHi`);

        const isMed = (targetPrefix === 'med');
        const data = ttsState.activeData[targetPrefix];
        const isActiveTargetSpeaking = (ttsState.isSpeaking && ttsState.activeTarget === targetPrefix);

        // Update transcript text preview
        if (transcriptEl && data) {
            const transcript = getSpeechScript(data, isMed, ttsState.lang);
            transcriptEl.textContent = transcript || (ttsState.lang === 'hi' ? 'सुरक्षा निर्देश उपलब्ध नहीं हैं।' : 'Safety instructions ready to play.');
        }

        // Language Buttons State
        if (langEnBtn && langHiBtn) {
            if (ttsState.lang === 'hi') {
                langHiBtn.classList.add('active');
                langEnBtn.classList.remove('active');
            } else {
                langEnBtn.classList.add('active');
                langHiBtn.classList.remove('active');
            }
        }

        // Active Speaking State
        if (card) {
            if (isActiveTargetSpeaking) {
                card.classList.add('is-speaking');
            } else {
                card.classList.remove('is-speaking');
            }
        }

        if (eq) {
            eq.style.display = isActiveTargetSpeaking ? 'inline-flex' : 'none';
        }

        if (playBtn) {
            const playLabel = playBtn.querySelector('.tts-play-label');
            const playIcon = playBtn.querySelector('i');
            if (isActiveTargetSpeaking) {
                if (playLabel) playLabel.textContent = 'Pause';
                if (playIcon) playIcon.className = 'fa-solid fa-pause';
                playBtn.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
            } else {
                if (playLabel) playLabel.textContent = (ttsState.lang === 'hi' ? 'सुनें' : 'Listen');
                if (playIcon) playIcon.className = 'fa-solid fa-play';
                playBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            }
        }

        if (stopBtn) {
            stopBtn.style.display = isActiveTargetSpeaking ? 'flex' : 'none';
        }
    }

    function playQuickTTS(targetPrefix) {
        if (!('speechSynthesis' in window)) {
            alert('Your browser does not support voice narration (Web Speech API). Please try Chrome, Edge, or Safari.');
            return;
        }

        const isMed = (targetPrefix === 'med');
        const data = ttsState.activeData[targetPrefix];
        if (!data) return;

        // If currently speaking this target, toggle pause / cancel
        if (ttsState.isSpeaking && ttsState.activeTarget === targetPrefix) {
            if (window.speechSynthesis.speaking) {
                window.speechSynthesis.cancel();
            }
            ttsState.isSpeaking = false;
            ttsState.activeTarget = null;
            updateTTSUI(targetPrefix);
            return;
        }

        // Cancel previous speech if running
        window.speechSynthesis.cancel();

        const textToRead = getSpeechScript(data, isMed, ttsState.lang);
        if (!textToRead) return;

        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.rate = 0.92; // Clear, comfortable pace for health/safety instructions
        utterance.pitch = 1.0;

        // Select voice matching language
        const voices = window.speechSynthesis.getVoices();
        if (ttsState.lang === 'hi') {
            utterance.lang = 'hi-IN';
            const hindiVoice = voices.find(v => (v.lang && (v.lang.startsWith('hi') || v.lang.includes('IN') || v.name.toLowerCase().includes('hindi'))));
            if (hindiVoice) utterance.voice = hindiVoice;
        } else {
            utterance.lang = 'en-US';
            const engVoice = voices.find(v => (v.lang && (v.lang === 'en-IN' || v.lang.startsWith('en')) && (v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('aria') || v.name.toLowerCase().includes('jenny')))) ||
                             voices.find(v => v.lang && v.lang.startsWith('en'));
            if (engVoice) utterance.voice = engVoice;
        }

        utterance.onstart = () => {
            ttsState.isSpeaking = true;
            ttsState.activeTarget = targetPrefix;
            updateTTSUI(targetPrefix);
        };

        utterance.onend = () => {
            ttsState.isSpeaking = false;
            ttsState.activeTarget = null;
            updateTTSUI(targetPrefix);
        };

        utterance.onerror = (e) => {
            console.warn('Speech synthesis error/interrupted:', e);
            ttsState.isSpeaking = false;
            ttsState.activeTarget = null;
            updateTTSUI(targetPrefix);
        };

        window.speechSynthesis.speak(utterance);
    }

    function setupQuickTTS(data, targetPrefix) {
        ttsState.activeData[targetPrefix] = data;

        const playBtn = document.getElementById(`${targetPrefix}TtsPlayBtn`);
        const stopBtn = document.getElementById(`${targetPrefix}TtsStopBtn`);
        const langEnBtn = document.getElementById(`${targetPrefix}TtsLangEn`);
        const langHiBtn = document.getElementById(`${targetPrefix}TtsLangHi`);

        if (playBtn && !playBtn.dataset.ttsBound) {
            playBtn.dataset.ttsBound = "true";
            playBtn.addEventListener('click', (e) => {
                e.preventDefault();
                playQuickTTS(targetPrefix);
            });
        }

        if (stopBtn && !stopBtn.dataset.ttsBound) {
            stopBtn.dataset.ttsBound = "true";
            stopBtn.addEventListener('click', (e) => {
                e.preventDefault();
                stopQuickTTS();
            });
        }

        if (langEnBtn && !langEnBtn.dataset.ttsBound) {
            langEnBtn.dataset.ttsBound = "true";
            langEnBtn.addEventListener('click', (e) => {
                e.preventDefault();
                ttsState.lang = 'en';
                const wasSpeaking = (ttsState.isSpeaking && ttsState.activeTarget === targetPrefix);
                updateTTSUI('food');
                updateTTSUI('med');
                if (wasSpeaking) {
                    playQuickTTS(targetPrefix);
                }
            });
        }

        if (langHiBtn && !langHiBtn.dataset.ttsBound) {
            langHiBtn.dataset.ttsBound = "true";
            langHiBtn.addEventListener('click', (e) => {
                e.preventDefault();
                ttsState.lang = 'hi';
                const wasSpeaking = (ttsState.isSpeaking && ttsState.activeTarget === targetPrefix);
                updateTTSUI('food');
                updateTTSUI('med');
                if (wasSpeaking) {
                    playQuickTTS(targetPrefix);
                }
            });
        }

        // Initialize display transcript and buttons
        updateTTSUI(targetPrefix);
    }

    // Ensure voices are loaded for SpeechSynthesis
    if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.getVoices();
        };
    }

    // --- Render Dedicated Medicine Salts & Side Effects Report ---
    function renderMedicineSaltsResult(data) {
        if (!medicineSaltsResultContainer) return;

        // Render Quick Summary View & Apply active view mode
        renderQuickSummary(data, 'med');
        setReadingViewMode(currentReadingViewMode);

        // Hide other containers
        if (resultContainer) resultContainer.style.display = 'none';
        if (compareResultContainer) compareResultContainer.style.display = 'none';

        // 1. Header Information
        const medTitle = document.getElementById('medResTitle');
        const medCategory = document.getElementById('medResCategory');
        const medGenericSalts = document.getElementById('medResGenericSalts');
        const medBrand = document.getElementById('medResBrand');
        const medForm = document.getElementById('medResForm');
        const medRxStatus = document.getElementById('medResRxStatus');
        const medSummary = document.getElementById('medResSummary');
        const medProductImg = document.getElementById('medResProductImg');

        if (medProductImg) {
            const svgMedFallback = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'%3E%3Crect width='100' height='100' fill='%230e7490'/%3E%3Cpath d='M32 50h36M50 32v36' stroke='%23ffffff' stroke-width='8' stroke-linecap='round'/%3E%3Ccircle cx='50' cy='50' r='38' stroke='%2338bdf8' stroke-width='4' stroke-dasharray='4 4'/%3E%3C/svg%3E";
            const initialMedSrc = data.user_uploaded_image || data.product_image_url || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&auto=format&fit=crop&q=80';
            medProductImg.src = initialMedSrc;
            medProductImg.onerror = () => {
                if (medProductImg.src !== svgMedFallback) {
                    medProductImg.src = svgMedFallback;
                }
            };
        }

        if (medTitle) medTitle.textContent = data.medicine_name || data.product_name || 'Pharmaceutical Formulation';
        if (medCategory) medCategory.textContent = data.therapeutic_class || 'Clinical Drug';
        if (medGenericSalts) medGenericSalts.textContent = data.generic_salts_name || (data.salts_used?.map(s => `${s.salt_name} (${s.strength || ''})`).join(' + ')) || 'Active Salts Combination';
        if (medBrand) medBrand.innerHTML = `<i class="fa-solid fa-industry"></i> ${data.brand || 'Generic / Multi-Source'}`;
        if (medForm) medForm.innerHTML = `<i class="fa-solid fa-tablets"></i> ${data.dosage_form || 'Formulation'}`;
        
        if (medRxStatus) {
            const rxText = data.prescription_status || 'OTC';
            medRxStatus.innerHTML = `<i class="fa-solid fa-prescription"></i> ${rxText}`;
            if (rxText.toLowerCase().includes('rx') || rxText.toLowerCase().includes('prescription') || rxText.toLowerCase().includes('schedule')) {
                medRxStatus.className = 'meta-pill rx-pill rx-prescription';
            } else {
                medRxStatus.className = 'meta-pill rx-pill rx-otc';
            }
        }

        if (medSummary) medSummary.textContent = data.summary_verdict || '';

        // Safety Grade & Index
        const grade = (data.overall_grade || 'A').toUpperCase();
        const gradeCard = document.getElementById('medResGradeCard');
        const gradeLetter = document.getElementById('medResGradeLetter');
        const gradeDesc = document.getElementById('medResGradeDesc');
        const safetyScore = document.getElementById('medResSafetyScore');

        if (gradeLetter) gradeLetter.textContent = grade;
        if (safetyScore) safetyScore.textContent = data.safety_score ?? 88;

        if (gradeCard && gradeDesc) {
            gradeCard.className = 'grade-circle-card';
            if (grade.includes('A')) {
                gradeCard.classList.add('grade-a');
                gradeDesc.textContent = 'High Safety Profile';
            } else if (grade.includes('B')) {
                gradeCard.classList.add('grade-b');
                gradeDesc.textContent = 'Good / Moderate Safety';
            } else if (grade.includes('C')) {
                gradeCard.classList.add('grade-c');
                gradeDesc.textContent = 'Caution / Monitored';
            } else {
                gradeCard.classList.add('grade-d');
                gradeDesc.textContent = 'High Caution / Strict Rx';
            }
        }

        // Primary Uses Chips
        const usesContainer = document.getElementById('medResUsesChips');
        if (usesContainer) {
            usesContainer.innerHTML = '';
            const uses = data.primary_uses || [];
            if (uses.length === 0) {
                usesContainer.innerHTML = '<span class="uses-chip">Standard Medical Indication</span>';
            } else {
                uses.forEach(use => {
                    const chip = document.createElement('span');
                    chip.className = 'uses-chip';
                    chip.innerHTML = `<i class="fa-solid fa-check"></i> ${use}`;
                    usesContainer.appendChild(chip);
                });
            }
        }

        // 2. Active Salts Grid
        const saltsGrid = document.getElementById('medSaltsGrid');
        const saltCountElem = document.getElementById('medResSaltCount');
        const salts = data.salts_used || [];
        
        if (saltCountElem) {
            saltCountElem.textContent = `${salts.length} Active Salt Molecule${salts.length === 1 ? '' : 's'} Decoded`;
        }

        if (saltsGrid) {
            saltsGrid.innerHTML = '';
            salts.forEach((salt, idx) => {
                const saltCard = document.createElement('div');
                saltCard.className = 'salt-card glass-panel';
                
                const status = (salt.salt_safety_status || 'safe').toLowerCase();
                let statusBadge = '<span class="safety-badge safety-safe"><i class="fa-solid fa-shield-check"></i> Safe API</span>';
                if (status.includes('hazard') || status.includes('danger')) {
                    statusBadge = '<span class="safety-badge safety-hazard"><i class="fa-solid fa-triangle-exclamation"></i> High Risk</span>';
                } else if (status.includes('caution') || status.includes('monitor')) {
                    statusBadge = '<span class="safety-badge safety-caution"><i class="fa-solid fa-circle-exclamation"></i> Monitor Dose</span>';
                }

                saltCard.innerHTML = `
                    <div class="salt-card-header">
                        <div class="salt-index-badge">Salt #${idx + 1}</div>
                        <div class="salt-strength-pill">${salt.strength || 'Standard Concentration'}</div>
                    </div>
                    <h4 class="salt-name">${salt.salt_name}</h4>
                    <div class="salt-role-tag"><i class="fa-solid fa-tag"></i> ${salt.role || 'Active Chemical Entity'}</div>
                    <div class="salt-action-box">
                        <strong>Therapeutic Action:</strong>
                        <p>${salt.therapeutic_action || 'Pharmacological target mechanism.'}</p>
                    </div>
                    <div class="salt-mech-box">
                        <strong><i class="fa-solid fa-microscope"></i> How it works in the body:</strong>
                        <p>${salt.how_it_works || 'Binds to biological receptors to deliver therapeutic relief.'}</p>
                    </div>
                    <div class="salt-card-footer">
                        ${statusBadge}
                    </div>
                `;
                saltsGrid.appendChild(saltCard);
            });
        }

        // Salt Combination Rationale
        const rationaleBox = document.getElementById('medSaltRationaleBox');
        const rationaleText = document.getElementById('medSaltRationaleText');
        if (rationaleBox && rationaleText) {
            if (data.salt_combination_rationale) {
                rationaleText.textContent = data.salt_combination_rationale;
                rationaleBox.style.display = 'block';
            } else {
                rationaleBox.style.display = 'none';
            }
        }

        // 3. Side Effects After Taking Section
        const sideEffects = data.side_effects_after_taking || {};

        // Stage A: Immediate Post-Intake Timeline (30-120 mins)
        const immediateList = document.getElementById('medImmediateEffectsList');
        if (immediateList) {
            immediateList.innerHTML = '';
            const imm = sideEffects.immediate_effects || [];
            if (imm.length === 0) {
                immediateList.innerHTML = '<li>Mild absorption; no acute uncomfortable sensations expected under normal dosing.</li>';
            } else {
                imm.forEach(effect => {
                    const li = document.createElement('li');
                    li.innerHTML = `<i class="fa-solid fa-stopwatch" style="color: var(--accent-amber); margin-right: 0.5rem;"></i> ${effect}`;
                    immediateList.appendChild(li);
                });
            }
        }

        // Stage B: Common Side Effects & Mitigation Tips
        const commonGrid = document.getElementById('medCommonEffectsGrid');
        if (commonGrid) {
            commonGrid.innerHTML = '';
            const common = sideEffects.common_side_effects || [];
            if (common.length === 0) {
                commonGrid.innerHTML = '<p style="color: var(--text-secondary); padding: 0.5rem;">Generally well tolerated with low incidence of common side effects.</p>';
            } else {
                common.forEach(item => {
                    const box = document.createElement('div');
                    box.className = 'common-effect-card';
                    
                    const sev = (item.severity || 'Mild').toLowerCase();
                    const sevClass = sev.includes('mod') ? 'sev-moderate' : 'sev-mild';

                    box.innerHTML = `
                        <div class="effect-top-row">
                            <h5 class="effect-name"><i class="fa-solid fa-circle-dot"></i> ${item.effect}</h5>
                            <span class="severity-pill ${sevClass}">${item.severity || 'Mild'}</span>
                        </div>
                        <div class="frequency-text"><i class="fa-regular fa-chart-bar"></i> ${item.frequency || 'Occasional'}</div>
                        <div class="management-tip">
                            <i class="fa-solid fa-lightbulb"></i>
                            <span>${item.management_tip || 'Take with water or food to mitigate discomfort.'}</span>
                        </div>
                    `;
                    commonGrid.appendChild(box);
                });
            }
        }

        // Stage C: Severe Red Flag Reactions
        const severeList = document.getElementById('medSevereReactionsList');
        if (severeList) {
            severeList.innerHTML = '';
            const severe = sideEffects.rare_severe_reactions || [];
            if (severe.length === 0) {
                severeList.innerHTML = '<div class="severe-item">Rare severe reactions are exceedingly uncommon when following therapeutic dosages.</div>';
            } else {
                severe.forEach(item => {
                    const div = document.createElement('div');
                    div.className = 'severe-item';
                    div.innerHTML = `
                        <div class="severe-reaction-title"><i class="fa-solid fa-triangle-exclamation"></i> ${item.reaction}</div>
                        <div class="severe-action-text"><i class="fa-solid fa-truck-medical"></i> <strong>Action:</strong> ${item.action_required || 'Stop taking and consult physician immediately.'}</div>
                    `;
                    severeList.appendChild(div);
                });
            }
        }

        // Stage D: Long-Term Impacts
        const longTermSubcard = document.getElementById('medLongTermSubcard');
        const longTermText = document.getElementById('medLongTermText');
        if (longTermSubcard && longTermText) {
            if (sideEffects.long_term_effects) {
                longTermText.textContent = sideEffects.long_term_effects;
                longTermSubcard.style.display = 'block';
            } else {
                longTermSubcard.style.display = 'none';
            }
        }

        // 4. How to Take Guidelines
        const guidelines = data.how_to_take_guidelines || {};
        const foodRel = document.getElementById('medFoodRelation');
        const timingGap = document.getElementById('medDoseTiming');
        const maxLimit = document.getElementById('medMaxLimit');
        const missedDose = document.getElementById('medMissedDose');
        const alcoholWarn = document.getElementById('medAlcoholWarning');
        const drivingWarn = document.getElementById('medDrivingWarning');

        if (foodRel) foodRel.textContent = guidelines.food_relation || 'Take After Food';
        if (timingGap) timingGap.textContent = guidelines.timing_and_gap || 'Every 6-8 hours as required';
        if (maxLimit) maxLimit.textContent = guidelines.max_daily_limit || 'Do not exceed maximum daily prescribed limit';
        if (missedDose) missedDose.textContent = guidelines.missed_dose_instruction || 'Take as soon as remembered; do not double dose';
        if (alcoholWarn) alcoholWarn.textContent = guidelines.alcohol_warning || 'Avoid concurrent alcohol consumption to avoid liver strain and sedation.';
        if (drivingWarn) drivingWarn.textContent = guidelines.driving_warning || 'Safe for normal activities unless experiencing drowsiness.';

        // 5. Demographic & Organ Safety Grid
        const demoGrid = document.getElementById('medDemoAdvisoryGrid');
        if (demoGrid) {
            demoGrid.innerHTML = '';
            const demo = data.demographic_safety || {};

            const demoKeys = [
                { id: 'pregnancy', title: 'Pregnancy Safety', icon: 'fa-solid fa-person-breastfeeding' },
                { id: 'breastfeeding', title: 'Lactation & Nursing', icon: 'fa-solid fa-baby' },
                { id: 'children', title: 'Pediatric Safety', icon: 'fa-solid fa-child' },
                { id: 'liver_safety', title: 'Liver (Hepatic) Safety', icon: 'fa-solid fa-liver' },
                { id: 'kidney_safety', title: 'Kidney (Renal) Safety', icon: 'fa-solid fa-droplet' },
                { id: 'diabetics', title: 'Diabetics & Glycemic Impact', icon: 'fa-solid fa-cubes-stacked' }
            ];

            demoKeys.forEach(k => {
                const item = demo[k.id] || { status: 'safe', note: 'Standard clinical precautions apply.' };
                const status = (item.status || 'safe').toLowerCase();
                let badgeClass = 'safety-safe';
                if (status.includes('unsafe') || status.includes('hazard') || status.includes('contraindicated')) {
                    badgeClass = 'safety-hazard';
                } else if (status.includes('caution') || status.includes('monitor')) {
                    badgeClass = 'safety-caution';
                }

                const card = document.createElement('div');
                card.className = 'advisory-card';
                card.innerHTML = `
                    <div class="advisory-header">
                        <div class="advisory-title"><i class="${k.icon}"></i> ${k.title}</div>
                        <span class="safety-badge ${badgeClass}">${status.toUpperCase()}</span>
                    </div>
                    ${item.fda_category ? `<div style="font-size: 0.8rem; color: var(--accent-cyan); font-weight: 700; margin-bottom: 0.35rem;">FDA: ${item.fda_category}</div>` : ''}
                    <div class="advisory-note">${item.note || 'Follow physician guidance.'}</div>
                `;
                demoGrid.appendChild(card);
            });
        }

        // 6. Dangerous Drug Interactions
        const interactionsGrid = document.getElementById('medInteractionsGrid');
        if (interactionsGrid) {
            interactionsGrid.innerHTML = '';
            const inters = data.critical_drug_interactions || [];
            if (inters.length === 0) {
                interactionsGrid.innerHTML = '<p style="color: var(--text-secondary); padding: 0.5rem;">No critical high-risk interactions identified under typical OTC usage.</p>';
            } else {
                inters.forEach(inter => {
                    const card = document.createElement('div');
                    card.className = 'interaction-box';
                    card.innerHTML = `
                        <div class="interaction-substance"><i class="fa-solid fa-ban" style="color: #f87171;"></i> ${inter.drug_or_substance}</div>
                        <p class="interaction-risk">${inter.risk}</p>
                    `;
                    interactionsGrid.appendChild(card);
                });
            }
        }

        // 7. Generic & Cheaper Equivalent Salt Substitutes
        const subsGrid = document.getElementById('medSubstitutesGrid');
        if (subsGrid) {
            subsGrid.innerHTML = '';
            const subs = data.generic_salt_substitutes || [];
            if (subs.length === 0) {
                subsGrid.innerHTML = '<p style="color: var(--text-secondary); padding: 0.5rem;">No generic alternative brands currently catalogued for this exact strength.</p>';
            } else {
                subs.forEach(sub => {
                    const card = document.createElement('div');
                    card.className = 'substitute-card';
                    card.innerHTML = `
                        <div class="sub-name"><i class="fa-solid fa-capsules" style="color: var(--accent-primary);"></i> ${sub.substitute_name}</div>
                        <div class="sub-match"><strong>Matched Salts:</strong> ${sub.salts_matched}</div>
                        <div class="sub-benefit"><i class="fa-solid fa-piggy-bank"></i> ${sub.cost_benefit || 'Equivalent active therapeutic molecule.'}</div>
                    `;
                    subsGrid.appendChild(card);
                });
            }
        }

        // Detailed Age-Group Clinical Tolerance Matrix
        renderDetailedAgeMatrix(data, 'medDetailedAgeGrid');

        // Display container and smoothly scroll to it
        medicineSaltsResultContainer.style.display = 'flex';
        medicineSaltsResultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // --- Render Single Food / Product Analysis ---
    function renderProductAnalysis(data) {
        const isMedicine = data.product_type === 'medicine';

        // Render Quick Summary View & Apply active view mode
        renderQuickSummary(data, 'food');
        setReadingViewMode(currentReadingViewMode);

        // Product Image Avatar
        const resProductImg = document.getElementById('resProductImg');
        if (resProductImg) {
            const svgFoodFallback = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'%3E%3Crect width='100' height='100' fill='%23065f46'/%3E%3Cpath d='M50 25c-15 0-25 10-25 25 0 20 25 35 25 35s25-15 25-35c0-15-10-25-25-25z' fill='%2310b981'/%3E%3Ccircle cx='50' cy='45' r='10' fill='%23ffffff' opacity='0.3'/%3E%3C/svg%3E";
            const initialFoodSrc = data.user_uploaded_image || data.product_image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80';
            resProductImg.src = initialFoodSrc;
            resProductImg.onerror = () => {
                if (resProductImg.src !== svgFoodFallback) {
                    resProductImg.src = svgFoodFallback;
                }
            };
        }

        // Header Data
        const resProductName = document.getElementById('resProductName');
        if (resProductName) resProductName.textContent = data.product_name || 'Product';
        
        const resCategory = document.getElementById('resCategory');
        if (resCategory) resCategory.textContent = data.category || (isMedicine ? data.therapeutic_class : 'Packaged Goods');
        
        const brand = data.brand || 'Generic';
        const serving = data.serving_size ? ` • Serving: ${data.serving_size}` : (data.dosage_form ? ` • Form: ${data.dosage_form}` : '');
        const resBrandServing = document.getElementById('resBrandServing');
        if (resBrandServing) resBrandServing.textContent = `${brand}${serving}`;
        
        const resSummaryVerdict = document.getElementById('resSummaryVerdict');
        if (resSummaryVerdict) resSummaryVerdict.textContent = data.summary_verdict || '';

        // Grade Badge
        const grade = (data.overall_grade || 'C').toUpperCase();
        const gradeCard = document.getElementById('resGradeCard');
        const gradeLetter = document.getElementById('resGradeLetter');
        const gradeDesc = document.getElementById('resGradeDesc');
        
        if (gradeLetter) gradeLetter.textContent = grade;
        if (gradeCard) {
            gradeCard.className = 'grade-circle-card';

            if (grade.includes('A')) {
                gradeCard.classList.add('grade-a');
                if (gradeDesc) gradeDesc.textContent = 'Excellent / Safe';
            } else if (grade.includes('B')) {
                gradeCard.classList.add('grade-b');
                if (gradeDesc) gradeDesc.textContent = 'Good Choice';
            } else if (grade.includes('C')) {
                gradeCard.classList.add('grade-c');
                if (gradeDesc) gradeDesc.textContent = 'Moderate Caution';
            } else if (grade.includes('D')) {
                gradeCard.classList.add('grade-d');
                if (gradeDesc) gradeDesc.textContent = 'High Caution';
            } else {
                gradeCard.classList.add('grade-e');
                if (gradeDesc) gradeDesc.textContent = 'Hazard / Avoid';
            }
        }

        // Health Score
        const resHealthScore = document.getElementById('resHealthScore');
        if (resHealthScore) resHealthScore.textContent = data.health_score ?? '--';
        
        const resScoreTag = document.getElementById('resScoreTag');
        if (resScoreTag) resScoreTag.textContent = isMedicine ? 'Safety Index' : 'Health Score';

        // Consumption Advice Pill
        const adviceElem = document.getElementById('resConsumptionAdvice');
        if (adviceElem) adviceElem.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${data.consumption_recommendation || 'Standard Consumption'}</span>`;

        // Section Toggling (Food vs Medicine)
        const foodSugarSection = document.getElementById('foodSugarSection');
        const medicineSection = document.getElementById('medicineSection');

        if (isMedicine) {
            if (foodSugarSection) foodSugarSection.style.display = 'none';
            if (medicineSection) medicineSection.style.display = 'grid';
            renderMedicineDetails(data);
        } else {
            if (foodSugarSection) foodSugarSection.style.display = 'grid';
            if (medicineSection) medicineSection.style.display = 'none';
            renderFoodDetails(data);
        }

        // Common: Ingredients Table
        renderIngredientsTable(data.ingredients || data.inactive_excipients || []);

        // Common: Demographic & Clinical Advisories
        renderDemographics(data.demographic_advisories || {});

        // Detailed Age-Group Tolerance & Metabolic Matrix (Food)
        renderDetailedAgeMatrix(data, 'foodDetailedAgeGrid');

        // Common: Positives & Concerning
        renderBullets('resPositivesList', data.positive_aspects || []);
        renderBullets('resConcernsList', data.concerning_aspects || []);

        // Bottom Card: Alternatives (Food) or Dosage (Medicine)
        renderBottomCard(data, isMedicine);

        if (medicineSaltsResultContainer) medicineSaltsResultContainer.style.display = 'none';
        if (resultContainer) {
            resultContainer.style.display = 'flex';
            resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // Render Food Specific: Sugar & NOVA
    function renderFoodDetails(data) {
        const sugar = data.sugar_audit || {};
        const addedGrams = sugar.added_sugar_g ?? 0;
        const totalGrams = sugar.total_sugar_g ?? 0;
        const whoPct = sugar.who_daily_limit_pct ?? Math.round((addedGrams / 25) * 100);

        const resAddedSugar = document.getElementById('resAddedSugar');
        if (resAddedSugar) resAddedSugar.textContent = `${addedGrams}g`;

        const resTotalSugar = document.getElementById('resTotalSugar');
        if (resTotalSugar) resTotalSugar.textContent = `${totalGrams}g`;

        const resWhoPct = document.getElementById('resWhoPct');
        if (resWhoPct) resWhoPct.textContent = `${whoPct}%`;

        const resGlycemicImpact = document.getElementById('resGlycemicImpact');
        if (resGlycemicImpact) resGlycemicImpact.textContent = sugar.glycemic_impact || 'Moderate';

        const fillWidth = Math.min(Math.max(whoPct, 5), 100);
        const sugarGaugeFill = document.getElementById('sugarGaugeFill');
        if (sugarGaugeFill) sugarGaugeFill.style.width = `${fillWidth}%`;

        const resSugarExplanation = document.getElementById('resSugarExplanation');
        if (resSugarExplanation) resSugarExplanation.textContent = sugar.sugar_explanation || '';

        // Sugar Chips
        const chipsContainer = document.getElementById('resSugarTypesList');
        if (chipsContainer) {
            chipsContainer.innerHTML = '';
            const types = (sugar.sugar_types_detected || []).concat(sugar.artificial_sweeteners || []).concat(sugar.sugar_alcohols || []);
            types.filter(t => t && t.toLowerCase() !== 'none').forEach(type => {
                const chip = document.createElement('span');
                chip.className = 'sugar-chip';
                chip.textContent = type;
                chipsContainer.appendChild(chip);
            });
        }

        // NOVA Profile
        const novaGroup = data.nova_group || 4;
        const resNovaBadge = document.getElementById('resNovaBadge');
        if (resNovaBadge) resNovaBadge.textContent = `Group ${novaGroup}`;

        const resNovaTitle = document.getElementById('resNovaTitle');
        if (resNovaTitle) resNovaTitle.textContent = data.nova_description || (novaGroup === 4 ? 'Ultra-Processed Food' : 'Processed Product');

        // Macros Grid
        const nutri = data.nutrition_highlights || {};
        const macroGrid = document.getElementById('resMacroGrid');
        if (macroGrid) {
            macroGrid.innerHTML = `
                <div class="macro-box"><span class="macro-val">${nutri.calories_kcal || '--'}</span><span class="macro-lbl">Calories</span></div>
                <div class="macro-box"><span class="macro-val">${nutri.total_fat_g || '--'}g</span><span class="macro-lbl">Total Fat</span></div>
                <div class="macro-box"><span class="macro-val">${nutri.saturated_fat_g || '--'}g</span><span class="macro-lbl">Sat. Fat</span></div>
                <div class="macro-box"><span class="macro-val">${nutri.sodium_mg || '--'}mg</span><span class="macro-lbl">Sodium</span></div>
                <div class="macro-box"><span class="macro-val">${nutri.dietary_fiber_g || '--'}g</span><span class="macro-lbl">Fiber</span></div>
                <div class="macro-box"><span class="macro-val">${nutri.protein_g || '--'}g</span><span class="macro-lbl">Protein</span></div>
            `;
        }
    }

    // Render Medicine Specific: APIs & Syrup Base
    function renderMedicineDetails(data) {
        const resTherapeuticClass = document.getElementById('resTherapeuticClass');
        if (resTherapeuticClass) resTherapeuticClass.textContent = data.therapeutic_class || 'Pharmaceutical formulation';

        // API List
        const apiList = document.getElementById('resApiList');
        apiList.innerHTML = '';
        const apis = data.active_ingredients || [];
        apis.forEach(api => {
            const item = document.createElement('div');
            item.className = 'api-item';
            item.innerHTML = `
                <div class="api-name">${api.name} <span style="font-weight: 500; font-size: 0.85rem; color: #a5b4fc;">(${api.strength || 'Standard dose'})</span></div>
                <div class="api-meta">Indication: ${api.purpose || 'Target therapy'}</div>
                <div class="api-mech">${api.mechanism || ''}</div>
            `;
            apiList.appendChild(item);
        });

        // Pharma Sugar & Excipients
        const sugarAudit = data.sugar_and_excipient_audit || {};
        const content = document.getElementById('resPharmaSugarContent');
        content.innerHTML = `
            <div style="margin-bottom: 0.8rem;">
                <strong>Contains Sugar/Syrup Base:</strong> ${sugarAudit.contains_sugar ? '<span style="color: #f87171;">YES (' + (sugarAudit.sugar_type || 'Syrup Base') + ')</span>' : '<span style="color: #34d399;">NO (Sugar-Free)</span>'}
            </div>
            <div style="margin-bottom: 0.8rem;">
                <strong>Diabetic Suitability:</strong> <span style="color: #e0e7ff; font-weight: 700;">${sugarAudit.diabetic_suitability || 'Consult Doctor'}</span>
            </div>
            <div style="margin-bottom: 0.8rem;">
                <strong>Alcohol / Ethanol Content:</strong> ${sugarAudit.alcohol_present ? '<span style="color: #f87171;">Present (' + (sugarAudit.alcohol_content_pct || 'Liquid vehicle') + ')</span>' : '<span>None Detected</span>'}
            </div>
            <p style="font-size: 0.85rem; color: var(--text-secondary);">${sugarAudit.explanation || ''}</p>
        `;
    }

    // Render Ingredients Table
    function renderIngredientsTable(ingredients) {
        const tbody = document.getElementById('ingredientsTableBody');
        tbody.innerHTML = '';
        document.getElementById('resIngredientCount').textContent = `${ingredients.length} Compounds Decoded`;

        ingredients.forEach((ing, idx) => {
            const tr = document.createElement('tr');
            const status = (ing.safety_status || 'safe').toLowerCase();
            let badgeClass = 'safety-safe';
            let badgeText = 'Safe';
            if (status.includes('hazard') || status.includes('danger')) {
                badgeClass = 'safety-hazard';
                badgeText = 'Hazard';
            } else if (status.includes('caution') || status.includes('mod')) {
                badgeClass = 'safety-caution';
                badgeText = 'Caution';
            }

            tr.innerHTML = `
                <td><strong>${idx + 1}</strong></td>
                <td><strong>${ing.name}</strong> <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">${ing.origin || ''}</span></td>
                <td><code>${ing.e_number || '--'}</code></td>
                <td>${ing.role || 'Ingredient'}</td>
                <td><span class="safety-badge ${badgeClass}">${badgeText}</span></td>
                <td style="font-size: 0.85rem; color: var(--text-secondary); max-width: 320px;">${ing.description || 'Standard formulation component.'}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Render Demographic Cards
    function renderDemographics(demo) {
        const grid = document.getElementById('advisoryGrid');
        grid.innerHTML = '';

        const keys = [
            { id: 'diabetics', title: 'Diabetics & Glycemic Safety', icon: 'fa-solid fa-droplet' },
            { id: 'hypertension_heart', title: 'Hypertension & Heart', icon: 'fa-solid fa-heart-pulse' },
            { id: 'children', title: 'Pediatric & Children', icon: 'fa-solid fa-child' },
            { id: 'pregnancy', title: 'Pregnancy & Lactation', icon: 'fa-solid fa-person-breastfeeding' }
        ];

        keys.forEach(k => {
            const item = demo[k.id] || { status: 'safe', note: 'Standard safety profile under normal conditions.' };
            const status = (item.status || 'safe').toLowerCase();
            let badgeClass = 'safety-safe';
            if (status.includes('unsafe')) badgeClass = 'safety-hazard';
            else if (status.includes('caution')) badgeClass = 'safety-caution';

            const card = document.createElement('div');
            card.className = 'advisory-card';
            card.innerHTML = `
                <div class="advisory-header">
                    <div class="advisory-title"><i class="${k.icon}"></i> ${k.title}</div>
                    <span class="safety-badge ${badgeClass}">${status.toUpperCase()}</span>
                </div>
                <div class="advisory-note">${item.note || ''}</div>
            `;
            grid.appendChild(card);
        });

        // Allergen Card
        const allergens = demo.allergens || [];
        if (allergens.length > 0) {
            const card = document.createElement('div');
            card.className = 'advisory-card';
            card.innerHTML = `
                <div class="advisory-header">
                    <div class="advisory-title"><i class="fa-solid fa-shield-virus"></i> Allergens Detected</div>
                    <span class="safety-badge safety-caution">ALLERGY ALERT</span>
                </div>
                <div class="advisory-note">${allergens.join(', ')}</div>
            `;
            grid.appendChild(card);
        }
    }

    // Render Bullet Lists
    function renderBullets(elemId, items) {
        const list = document.getElementById(elemId);
        if (!list) return;
        list.innerHTML = '';
        if (items.length === 0) {
            list.innerHTML = '<li>None explicitly noted.</li>';
            return;
        }
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
    }

    // Render Bottom Card (Alternatives or Dosage)
    function renderBottomCard(data, isMedicine) {
        const cardTitle = document.getElementById('bottomCardTitle');
        const cardSubtitle = document.getElementById('bottomCardSubtitle');
        const content = document.getElementById('bottomCardContent');
        content.innerHTML = '';

        if (isMedicine) {
            cardTitle.textContent = 'Dosage Guidelines & Storage Advice';
            cardSubtitle.textContent = 'Clinical Pharmacist Standard Guidelines';
            const dose = data.dosage_and_administration || {};
            content.innerHTML = `
                <div class="alt-item" style="border-color: rgba(99, 102, 241, 0.3); background: rgba(99, 102, 241, 0.05);">
                    <div class="alt-name" style="color: #c7d2fe;">Standard Adult Dose</div>
                    <div class="alt-reason">${dose.standard_guideline || 'As directed by physician.'}</div>
                </div>
                <div class="alt-item" style="border-color: rgba(99, 102, 241, 0.3); background: rgba(99, 102, 241, 0.05);">
                    <div class="alt-name" style="color: #c7d2fe;">Administration Timing</div>
                    <div class="alt-reason">${dose.timing || 'With or after food.'} (Max: ${dose.max_daily_dose || 'Consult label'})</div>
                </div>
            `;
        } else {
            cardTitle.textContent = 'Healthier & Cleaner Alternatives';
            cardSubtitle.textContent = 'Nutritionist Approved Cleaner Substitutes';
            const alts = data.healthier_alternatives || [];
            if (alts.length === 0) {
                content.innerHTML = '<p style="color: var(--text-secondary);">No direct alternatives needed.</p>';
            } else {
                alts.forEach(alt => {
                    const item = document.createElement('div');
                    item.className = 'alt-item';
                    item.innerHTML = `
                        <div class="alt-name">${alt.name}</div>
                        <div class="alt-reason">${alt.reason}</div>
                    `;
                    content.appendChild(item);
                });
            }
        }
    }

    // Render Head-to-Head Comparison
    function renderComparisonResult(data) {
        compareResultContainer.innerHTML = `
            <div class="comparison-card glass-panel">
                <div class="winner-banner">
                    <span class="winner-label"><i class="fa-solid fa-trophy"></i> Head-to-Head Winner</span>
                    <div class="winner-name">${data.winner || 'Comparison Result'}</div>
                    <div class="winner-reason">${data.winner_reason || ''}</div>
                </div>

                <div class="compare-products-row">
                    <div class="compare-p-box">
                        <div class="compare-p-name">${data.product_1_name}</div>
                        <div style="font-size: 1.8rem; font-weight: 700; color: var(--accent-primary); margin-bottom: 0.25rem;">Grade ${data.product_1_grade || 'B'}</div>
                        <div style="color: var(--text-secondary); font-size: 0.85rem;">Health Score: ${data.product_1_health_score || '--'}/100</div>
                    </div>
                    <div class="compare-p-box">
                        <div class="compare-p-name">${data.product_2_name}</div>
                        <div style="font-size: 1.8rem; font-weight: 700; color: var(--accent-cyan); margin-bottom: 0.25rem;">Grade ${data.product_2_grade || 'C'}</div>
                        <div style="color: var(--text-secondary); font-size: 0.85rem;">Health Score: ${data.product_2_health_score || '--'}/100</div>
                    </div>
                </div>

                <div class="glass-card" style="margin-bottom: 0.9rem;">
                    <h3 class="card-title" style="margin-bottom: 0.5rem;"><i class="fa-solid fa-cubes-stacked" style="color: var(--accent-rose); font-size: 0.95rem; margin-right: 0.35rem;"></i> Sugar & Glycemic Comparison</h3>
                    <p style="color: var(--text-secondary); font-size: 0.88rem; line-height: 1.5;">${data.sugar_comparison?.verdict || ''}</p>
                </div>

                <div class="glass-card" style="margin-bottom: 1.2rem;">
                    <h3 class="card-title" style="margin-bottom: 0.5rem;"><i class="fa-solid fa-flask" style="color: var(--accent-cyan); font-size: 0.95rem; margin-right: 0.35rem;"></i> Clean Ingredients & Additives Comparison</h3>
                    <p style="color: var(--text-secondary); font-size: 0.88rem; line-height: 1.5;">${data.ingredient_comparison?.verdict || ''}</p>
                </div>

                <div style="background: var(--bg-primary); border: 1px solid var(--border-color); padding: 1rem 1.2rem; border-radius: var(--radius-sm); text-align: center;">
                    <strong style="color: var(--text-primary); display: block; margin-bottom: 0.25rem; font-size: 0.88rem;">Clinical Takeaway:</strong>
                    <span style="color: var(--text-secondary); font-size: 0.85rem; line-height: 1.5;">${data.recommendation_summary || ''}</span>
                </div>
            </div>
        `;
        compareResultContainer.style.display = 'block';
        compareResultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Print & Copy Actions (Standard Report)
    if (printReportBtn) {
        printReportBtn.addEventListener('click', () => {
            window.print();
        });
    }

    if (copySummaryBtn) {
        copySummaryBtn.addEventListener('click', () => {
            if (!currentAnalysisData) return;
            const text = `LabelLogic AI Report for ${currentAnalysisData.product_name}:
Grade: ${currentAnalysisData.overall_grade} (Health Score: ${currentAnalysisData.health_score}/100)
Verdict: ${currentAnalysisData.summary_verdict}
Recommendation: ${currentAnalysisData.consumption_recommendation}`;

            navigator.clipboard.writeText(text).then(() => {
                alert('Summary copied to clipboard!');
            });
        });
    }

    // Print & Copy Actions (Dedicated Medicine Salts Report)
    if (printMedReportBtn) {
        printMedReportBtn.addEventListener('click', () => {
            window.print();
        });
    }

    if (copyMedSummaryBtn) {
        copyMedSummaryBtn.addEventListener('click', () => {
            if (!currentMedicineData) return;
            const saltsStr = (currentMedicineData.salts_used || []).map(s => `${s.salt_name} (${s.strength || ''})`).join(', ');
            const immStr = (currentMedicineData.side_effects_after_taking?.immediate_effects || []).join('; ');
            const text = `LabelLogic AI Medicine & Salt Report for ${currentMedicineData.medicine_name}:
Active Salts: ${saltsStr}
Therapeutic Class: ${currentMedicineData.therapeutic_class}
Safety Grade: ${currentMedicineData.overall_grade} (Safety Index: ${currentMedicineData.safety_score}/100)
Immediate Sensations Post-Intake: ${immStr}
Clinical Verdict: ${currentMedicineData.summary_verdict}
How to take: ${currentMedicineData.how_to_take_guidelines?.food_relation || 'After food'}`;

            navigator.clipboard.writeText(text).then(() => {
                alert('Medicine salts & side-effects summary copied to clipboard!');
            });
        });
    }
});

