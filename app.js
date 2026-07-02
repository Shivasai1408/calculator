/**
 * Calce - Premium Calculator Engine & UI Script
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // UI Elements Selection
    // ==========================================================================
    const calculatorCard = document.getElementById('calculator-main');
    const calcExpression = document.getElementById('calc-expression');
    const calcResult = document.getElementById('calc-result');
    const errorBadge = document.getElementById('error-badge');
    const angleUnitBadge = document.getElementById('angle-unit');
    
    // Toggles & Controls
    const soundToggleBtn = document.getElementById('sound-toggle-btn');
    const themeMenuBtn = document.getElementById('theme-menu-btn');
    const themeMenu = document.getElementById('theme-menu');
    const historyToggleBtn = document.getElementById('history-toggle-btn');
    const historyCloseBtn = document.getElementById('history-close-btn');
    const historyDrawer = document.getElementById('history-drawer');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    
    // Mode switcher buttons
    const modeStdBtn = document.getElementById('mode-std');
    const modeSciBtn = document.getElementById('mode-sci');
    const keypadSci = document.getElementById('keypad-sci');
    const btnDegRad = document.getElementById('btn-deg-rad');

    // All input buttons
    const buttons = document.querySelectorAll('.btn');

    // ==========================================================================
    // Application State Variables
    // ==========================================================================
    let inputExpression = '';      // Raw mathematical expression built
    let displayExpression = '';    // String displayed on expression line
    let lastResult = '';           // Stored last calculated result
    let isEvaluated = false;       // Flag if screen is showing evaluation result
    let isDegMode = true;          // Flag for Degree (true) vs Radian (false)
    let isSoundOn = true;          // Audio click feedback enabled
    let history = [];              // Calculation history array

    // Web Audio Context setup for synthesised tactile click sound
    let audioCtx = null;

    // ==========================================================================
    // Initialize Local Storage Configuration
    // ==========================================================================
    const initApp = () => {
        // Load Theme
        const storedTheme = localStorage.getItem('calce-theme') || 'theme-glass-dark';
        document.body.className = storedTheme;
        document.querySelectorAll('.theme-opt').forEach(opt => {
            if (opt.getAttribute('data-theme') === storedTheme) {
                opt.classList.add('active');
            } else {
                opt.classList.remove('active');
            }
        });

        // Load Sound state
        const storedSound = localStorage.getItem('calce-sound');
        isSoundOn = storedSound !== 'false'; // defaults to true
        updateSoundIcon();

        // Load History
        const storedHistory = localStorage.getItem('calce-history');
        if (storedHistory) {
            history = JSON.parse(storedHistory);
            renderHistory();
        }

        // Initialize display
        updateDisplay();
    };

    // ==========================================================================
    // Tactile Click Synthesizer (Web Audio API)
    // ==========================================================================
    const playTactileClick = () => {
        if (!isSoundOn) return;
        
        try {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            // Create a short, premium, high-pitched mechanical click sound
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, audioCtx.currentTime); // 880Hz (A5)
            osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.05);

            gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime); // Soft volume
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

            osc.start();
            osc.stop(audioCtx.currentTime + 0.05);
        } catch (e) {
            console.warn('Web Audio API not supported or blocked by browser policies.', e);
        }
    };

    // ==========================================================================
    // Layout and Mode Switching
    // ==========================================================================
    const toggleMode = (mode) => {
        if (mode === 'scientific') {
            modeStdBtn.classList.remove('active');
            modeSciBtn.classList.add('active');
            keypadSci.classList.remove('hidden');
            calculatorCard.classList.add('scientific-active');
            angleUnitBadge.style.display = 'inline-block';
        } else {
            modeSciBtn.classList.remove('active');
            modeStdBtn.classList.add('active');
            keypadSci.classList.add('hidden');
            calculatorCard.classList.remove('scientific-active');
            angleUnitBadge.style.display = 'none';
        }
        playTactileClick();
    };


    // Mode button listeners are set up in the Scan section below

    // Angle unit toggle (Deg / Rad)
    btnDegRad.addEventListener('click', () => {
        isDegMode = !isDegMode;
        btnDegRad.textContent = isDegMode ? 'Rad' : 'Deg';
        angleUnitBadge.textContent = isDegMode ? 'DEG' : 'RAD';
        angleUnitBadge.classList.add('badge-pulse');
        setTimeout(() => angleUnitBadge.classList.remove('badge-pulse'), 300);
        playTactileClick();
    });

    // ==========================================================================
    // Theme Dropdown Menu
    // ==========================================================================
    themeMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        themeMenu.classList.toggle('show');
        playTactileClick();
    });

    document.querySelectorAll('.theme-opt').forEach(opt => {
        opt.addEventListener('click', (e) => {
            const chosenTheme = e.target.getAttribute('data-theme');
            document.body.className = chosenTheme;
            localStorage.setItem('calce-theme', chosenTheme);
            
            // Mark active class
            document.querySelectorAll('.theme-opt').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            themeMenu.classList.remove('show');
            playTactileClick();
        });
    });

    // Close theme menu if clicked outside
    document.addEventListener('click', () => {
        themeMenu.classList.remove('show');
    });

    // ==========================================================================
    // Sound Toggle Controls
    // ==========================================================================
    const updateSoundIcon = () => {
        const icon = soundToggleBtn.querySelector('i');
        if (isSoundOn) {
            icon.className = 'fa-solid fa-volume-high';
            soundToggleBtn.title = 'Mute Sound';
        } else {
            icon.className = 'fa-solid fa-volume-xmark';
            soundToggleBtn.title = 'Unmute Sound';
        }
    };

    soundToggleBtn.addEventListener('click', () => {
        isSoundOn = !isSoundOn;
        localStorage.setItem('calce-sound', isSoundOn);
        updateSoundIcon();
        if (isSoundOn) {
            playTactileClick();
        }
    });

    // ==========================================================================
    // History Panel Functionality
    // ==========================================================================
    historyToggleBtn.addEventListener('click', () => {
        historyDrawer.classList.add('open');
        playTactileClick();
    });

    historyCloseBtn.addEventListener('click', () => {
        historyDrawer.classList.remove('open');
        playTactileClick();
    });

    const addHistoryEntry = (expr, res) => {
        // Limit history to 30 items
        if (history.length >= 30) {
            history.pop();
        }
        history.unshift({ expr, res });
        localStorage.setItem('calce-history', JSON.stringify(history));
        renderHistory();
    };

    const renderHistory = () => {
        if (history.length === 0) {
            historyList.innerHTML = '<div class="empty-history"><i class="fa-solid fa-folder-open"></i>No history yet</div>';
            return;
        }

        historyList.innerHTML = '';
        history.forEach((entry, idx) => {
            const item = document.createElement('div');
            item.className = 'history-entry';
            item.innerHTML = `
                <div class="history-expr">${escapeHTML(entry.expr)}</div>
                <div class="history-res">${escapeHTML(entry.res)}</div>
            `;
            item.addEventListener('click', () => {
                // Load history item into screen
                inputExpression = entry.expr;
                displayExpression = entry.expr;
                isEvaluated = false;
                updateDisplay();
                historyDrawer.classList.remove('open');
                playTactileClick();
            });
            historyList.appendChild(item);
        });
    };

    clearHistoryBtn.addEventListener('click', () => {
        history = [];
        localStorage.removeItem('calce-history');
        renderHistory();
        playTactileClick();
    });

    const escapeHTML = (str) => {
        return str.replace(/[&<>'"]/g, 
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    };

    // ==========================================================================
    // Calculator Display Rendering
    // ==========================================================================
    const updateDisplay = () => {
        // Format display line nicely
        calcExpression.textContent = formatDisplay(displayExpression);
        
        // Horizontal scroll to end
        calcExpression.scrollLeft = calcExpression.scrollWidth;
        
        if (isEvaluated) {
            calcResult.textContent = formatResult(lastResult);
        } else {
            // Display active building input
            if (inputExpression === '') {
                calcResult.textContent = '0';
            } else {
                // Find trailing part or show active token
                calcResult.textContent = formatDisplay(inputExpression);
            }
        }
        calcResult.scrollLeft = calcResult.scrollWidth;
        errorBadge.style.display = 'none';
    };

    // Render operations cleanly (e.g. replacing math tokens with symbols)
    const formatDisplay = (expr) => {
        if (!expr) return '';
        return expr
            .replace(/\*/g, ' × ')
            .replace(/\//g, ' ÷ ')
            .replace(/\+/g, ' + ')
            .replace(/\-/g, ' − ')
            .replace(/sqrt\(/g, '√(')
            .replace(/pi/g, 'π')
            .replace(/exp/g, 'e+')
            .replace(/mod/g, ' mod ');
    };

    const formatResult = (res) => {
        if (res === null || res === undefined || isNaN(Number(res))) {
            return res;
        }
        const num = Number(res);
        // Avoid ugly float decimals (e.g. 0.1 + 0.2 = 0.30000000000000004)
        if (Math.abs(num) < 1e-9 && num !== 0) {
            return num.toExponential(6);
        }
        if (Math.abs(num) > 1e12) {
            return num.toExponential(6);
        }
        // Round to 10 decimal places to fix float representation, then strip trailing zeros
        return parseFloat(num.toFixed(10)).toString();
    };

    const showError = () => {
        errorBadge.style.display = 'inline-block';
        calcResult.textContent = 'Error';
    };

    // ==========================================================================
    // Mathematical Evaluation Engine
    // ==========================================================================
    const evaluate = () => {
        if (!inputExpression) return;
        
        try {
            let expr = inputExpression;
            
            // Check matching parentheses
            const openParens = (expr.match(/\(/g) || []).length;
            const closeParens = (expr.match(/\)/g) || []).length;
            if (openParens > closeParens) {
                expr += ')'.repeat(openParens - closeParens);
            }
            
            const sanitizedExpr = prepareExpression(expr);
            const result = runParser(sanitizedExpr);
            
            if (result === null || isNaN(result) || !isFinite(result)) {
                showError();
                return;
            }

            lastResult = result.toString();
            addHistoryEntry(expr, lastResult);
            isEvaluated = true;
            updateDisplay();
        } catch (e) {
            console.error('Parsing error: ', e);
            showError();
        }
    };

    // Format syntax into parser-ready forms
    const prepareExpression = (expr) => {
        let text = expr;
        
        // Auto multiplication for patterns like: 5(2), pi(3), e(2), (2)(3), 4pi, 4sqrt(2)
        text = text.replace(/(\d)(\()/g, '$1*($2');
        text = text.replace(/(\))(\()/g, '$1*($2');
        text = text.replace(/(\))(\d)/g, '$1*$2');
        text = text.replace(/(\d)(pi|e|sin|cos|tan|log|ln|sqrt)/g, '$1*$2');
        text = text.replace(/(\)|pi|e)(\()/g, '$1*($2');
        text = text.replace(/(pi|e)(pi|e|sin|cos|tan|log|ln|sqrt)/g, '$1*$2');

        // Modulo replacements
        text = text.replace(/mod/g, '%');

        // Constants
        text = text.replace(/pi/g, Math.PI.toString());
        text = text.replace(/\be\b/g, Math.E.toString());

        return text;
    };

    // Safe mathematical expression parser (custom tokenizer + shunting yard or simple recursive parser)
    // Avoid running raw JavaScript eval directly with unchecked expressions
    const runParser = (exprString) => {
        // We will build a math solver function that evaluates math safely
        // Supported operators: +, -, *, /, ^ (power), % (modulo)
        // Supported functions: sin, cos, tan, log (base 10), ln (natural), sqrt
        // Support factorials: x!
        
        let s = exprString.replace(/\s+/g, ''); // strip whitespace
        
        // Helper to solve factorials in expressions: find numbers followed by !
        // Evaluate them from innermost outwards
        while (s.includes('!')) {
            const match = s.match(/([0-9.]+)!/);
            if (!match) break;
            const num = parseFloat(match[1]);
            if (num < 0 || !Number.isInteger(num)) return null; // Factorial only for non-negative integers
            s = s.replace(match[0], calculateFactorial(num).toString());
        }

        // Custom evaluator using tokens and simple operator precedence
        // To build a robust custom evaluator, let's write a simple recursive descent parser
        let index = 0;

        function peek() {
            return s.charAt(index);
        }

        function getChar() {
            return s.charAt(index++);
        }

        function parseExpression() {
            let result = parseTerm();
            while (peek() === '+' || peek() === '-') {
                const op = getChar();
                const nextTerm = parseTerm();
                if (op === '+') result += nextTerm;
                else result -= nextTerm;
            }
            return result;
        }

        function parseTerm() {
            let result = parseFactor();
            while (peek() === '*' || peek() === '/' || peek() === '%') {
                const op = getChar();
                const nextFactor = parseFactor();
                if (op === '*') {
                    result *= nextFactor;
                } else if (op === '/') {
                    if (nextFactor === 0) throw new Error('Division by zero');
                    result /= nextFactor;
                } else {
                    result %= nextFactor;
                }
            }
            return result;
        }

        function parseFactor() {
            let result = parsePower();
            while (peek() === '^') {
                getChar(); // consume '^'
                const power = parseFactor(); // Right associative
                result = Math.pow(result, power);
            }
            return result;
        }

        function parsePower() {
            const c = peek();
            
            // Unary operators
            if (c === '+') {
                getChar();
                return parsePower();
            }
            if (c === '-') {
                getChar();
                return -parsePower();
            }

            // Parentheses
            if (c === '(') {
                getChar(); // consume '('
                const val = parseExpression();
                if (getChar() !== ')') throw new Error('Unbalanced parentheses');
                return val;
            }

            // Named functions (trig, log, etc)
            if (/[a-z]/.test(c)) {
                let funcName = '';
                while (/[a-z]/.test(peek())) {
                    funcName += getChar();
                }
                
                if (peek() !== '(') throw new Error('Expected function arguments');
                getChar(); // consume '('
                const arg = parseExpression();
                if (getChar() !== ')') throw new Error('Expected end of function');

                switch (funcName) {
                    case 'sin':
                        return isDegMode ? Math.sin(arg * Math.PI / 180) : Math.sin(arg);
                    case 'cos':
                        return isDegMode ? Math.cos(arg * Math.PI / 180) : Math.cos(arg);
                    case 'tan':
                        return isDegMode ? Math.tan(arg * Math.PI / 180) : Math.tan(arg);
                    case 'log':
                        return Math.log10(arg);
                    case 'ln':
                        return Math.log(arg);
                    case 'sqrt':
                        if (arg < 0) throw new Error('Negative square root');
                        return Math.sqrt(arg);
                    case 'exp':
                        // scientific exponent modifier: multiplies arg by 10^x
                        // e.g. 2 exp 3 is processed as 2e+3, handled at token level or function.
                        // Here, EXP acts as: activeValue * 10^nextValue. Let's make exp(x) = Math.exp(x)
                        return Math.exp(arg);
                    default:
                        throw new Error('Unknown function: ' + funcName);
                }
            }

            // Numeric values
            let numStr = '';
            while (/[0-9.]/.test(peek()) || (peek() === 'e' && /[0-9+-]/.test(s.charAt(index + 1)))) {
                // handle scientific E notation, like 1e-5
                if (peek() === 'e') {
                    numStr += getChar(); // consume 'e'
                    numStr += getChar(); // consume sign
                } else {
                    numStr += getChar();
                }
            }
            if (numStr === '') throw new Error('Expected number');
            return parseFloat(numStr);
        }

        const finalResult = parseExpression();
        if (index < s.length) {
            throw new Error('Unexpected characters at end of expression');
        }
        return finalResult;
    };

    const calculateFactorial = (n) => {
        if (n === 0 || n === 1) return 1;
        let res = 1;
        for (let i = 2; i <= n; i++) {
            res *= i;
        }
        return res;
    };

    // ==========================================================================
    // Interactive Button Logic Manager
    // ==========================================================================
    const handleInput = (val, action) => {
        playTactileClick();

        if (action === 'clear') {
            inputExpression = '';
            displayExpression = '';
            isEvaluated = false;
            updateDisplay();
            return;
        }

        if (action === 'backspace') {
            if (isEvaluated) {
                inputExpression = '';
                displayExpression = '';
                isEvaluated = false;
                updateDisplay();
                return;
            }
            // Delete characters. Functions like sqrt(, sin(, log( need full backspaces.
            const matchedFuncs = inputExpression.match(/(sin\(|cos\(|tan\(|log\(|ln\(|sqrt\()$/);
            if (matchedFuncs) {
                inputExpression = inputExpression.slice(0, -matchedFuncs[0].length);
            } else {
                inputExpression = inputExpression.slice(0, -1);
            }
            displayExpression = inputExpression;
            updateDisplay();
            return;
        }

        if (action === 'calculate') {
            evaluate();
            return;
        }

        // If evaluated, start a new calculation with previous result if user inputs operator
        if (isEvaluated) {
            const isOperator = ['+', '-', '*', '/', '^', 'mod'].includes(val);
            if (isOperator) {
                inputExpression = lastResult + val;
            } else {
                inputExpression = val;
            }
            isEvaluated = false;
        } else {
            // Append value
            // Handle scientific functional insert (e.g. sin becomes sin()
            if (['sin', 'cos', 'tan', 'log', 'ln', 'sqrt'].includes(val)) {
                inputExpression += val + '(';
            } else {
                inputExpression += val;
            }
        }

        displayExpression = inputExpression;
        updateDisplay();
    };

    // Add visual touch triggers to HTML elements
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const val = btn.getAttribute('data-val');
            const action = btn.getAttribute('data-action');
            handleInput(val, action);
        });
    });

    // ==========================================================================
    // Global Keyboard Listeners
    // ==========================================================================
    window.addEventListener('keydown', (e) => {
        let val = null;
        let action = null;
        let buttonSelector = null;

        // Key mappings
        if (e.key >= '0' && e.key <= '9') {
            val = e.key;
            buttonSelector = `.btn-num[data-val="${val}"]`;
        } else if (e.key === '.') {
            val = '.';
            buttonSelector = `.btn-num[data-val="."]`;
        } else if (e.key === '+') {
            val = '+';
            buttonSelector = `.btn-op[data-val="+"]`;
        } else if (e.key === '-') {
            val = '-';
            buttonSelector = `.btn-op[data-val="-"]`;
        } else if (e.key === '*') {
            val = '*';
            buttonSelector = `.btn-op[data-val="*"]`;
        } else if (e.key === '/') {
            val = '/';
            buttonSelector = `.btn-op[data-val="/"]`;
        } else if (e.key === '%') {
            val = '%';
            buttonSelector = `.btn-control[data-val="%"]`;
        } else if (e.key === '^') {
            val = '^';
            buttonSelector = `.btn-sci[data-val="^"]`;
        } else if (e.key === '(') {
            val = '(';
            buttonSelector = `.btn-sci[data-val="("]`;
        } else if (e.key === ')') {
            val = ')';
            buttonSelector = `.btn-sci[data-val=")"]`;
        } else if (e.key === 'Enter' || e.key === '=') {
            action = 'calculate';
            buttonSelector = `#btn-equals`;
            e.preventDefault();
        } else if (e.key === 'Backspace') {
            action = 'backspace';
            buttonSelector = `#btn-backspace`;
        } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
            action = 'clear';
            buttonSelector = `#btn-clear`;
        } 
        
        // Scientific key bindings
        else if (e.key.toLowerCase() === 's') {
            val = 'sin';
            buttonSelector = `.btn-sci[data-val="sin"]`;
        } else if (e.key.toLowerCase() === 'o') {
            val = 'cos';
            buttonSelector = `.btn-sci[data-val="cos"]`;
        } else if (e.key.toLowerCase() === 't') {
            val = 'tan';
            buttonSelector = `.btn-sci[data-val="tan"]`;
        } else if (e.key.toLowerCase() === 'l') {
            val = 'log';
            buttonSelector = `.btn-sci[data-val="log"]`;
        } else if (e.key.toLowerCase() === 'n') {
            val = 'ln';
            buttonSelector = `.btn-sci[data-val="ln"]`;
        } else if (e.key.toLowerCase() === 'q') { // Q for square root (q-u-a-d)
            val = 'sqrt';
            buttonSelector = `.btn-sci[data-val="sqrt"]`;
        } else if (e.key.toLowerCase() === 'p') {
            val = 'pi';
            buttonSelector = `.btn-sci[data-val="pi"]`;
        } else if (e.key.toLowerCase() === 'e') {
            val = 'e';
            buttonSelector = `.btn-sci[data-val="e"]`;
        }

        if (buttonSelector) {
            const btnEl = document.querySelector(buttonSelector);
            if (btnEl) {
                // Add mechanical keyboard active effect
                btnEl.classList.add('keyboard-active');
                setTimeout(() => btnEl.classList.remove('keyboard-active'), 100);
                
                // Do not trigger actions if history drawer is open (unless it is Escape/Close)
                if (historyDrawer.classList.contains('open') && e.key !== 'Escape') {
                    return;
                }
                
                handleInput(val, action);
            }
        }
    });

    // ==========================================================================
    // Scan / Image Upload OCR Feature
    // ==========================================================================
    const uploadToggleBtn = document.getElementById('upload-toggle-btn');
    const modeScanBtn = document.getElementById('mode-scan');
    const scanPanel = document.getElementById('scan-panel');
    const scanDropzone = document.getElementById('scan-dropzone');
    const scanFileInput = document.getElementById('scan-file-input');
    const scanDropzoneContent = document.getElementById('scan-dropzone-content');
    const scanPreview = document.getElementById('scan-preview');
    const scanPreviewImg = document.getElementById('scan-preview-img');
    const scanRemoveBtn = document.getElementById('scan-remove-btn');
    const scanProcessing = document.getElementById('scan-processing');
    const scanProgressFill = document.getElementById('scan-progress-fill');
    const scanProgressLabel = document.getElementById('scan-progress-label');
    const scanResult = document.getElementById('scan-result');
    const scanResultExpression = document.getElementById('scan-result-expression');
    const scanResultAnswer = document.getElementById('scan-result-answer');
    const scanUseBtn = document.getElementById('scan-use-btn');
    const scanRetryBtn = document.getElementById('scan-retry-btn');
    const displaySection = document.querySelector('.display-section');
    const keypadSection = document.querySelector('.keypad-section');

    let scanRecognizedExpr = '';

    // Activate scan mode
    const activateScanMode = () => {
        modeStdBtn.classList.remove('active');
        modeSciBtn.classList.remove('active');
        modeScanBtn.classList.add('active');
        keypadSci.classList.add('hidden');
        calculatorCard.classList.remove('scientific-active');
        scanPanel.classList.remove('hidden');
        displaySection.style.display = 'none';
        keypadSection.style.display = 'none';
        angleUnitBadge.style.display = 'none';
        resetScanUI();
        playTactileClick();
    };

    const deactivateScanMode = () => {
        modeScanBtn.classList.remove('active');
        scanPanel.classList.add('hidden');
        displaySection.style.display = '';
        keypadSection.style.display = '';
    };

    // Override existing mode toggles to also deactivate scan
    const originalToggleMode = toggleMode;
    const toggleModeWrapper = (mode) => {
        if (mode === 'scan') {
            activateScanMode();
            return;
        }
        deactivateScanMode();
        if (mode === 'scientific') {
            modeStdBtn.classList.remove('active');
            modeSciBtn.classList.add('active');
            keypadSci.classList.remove('hidden');
            calculatorCard.classList.add('scientific-active');
            angleUnitBadge.style.display = 'inline-block';
        } else {
            modeSciBtn.classList.remove('active');
            modeStdBtn.classList.add('active');
            keypadSci.classList.add('hidden');
            calculatorCard.classList.remove('scientific-active');
            angleUnitBadge.style.display = 'none';
        }
        playTactileClick();
    };

    modeStdBtn.addEventListener('click', () => toggleModeWrapper('standard'));
    modeSciBtn.addEventListener('click', () => toggleModeWrapper('scientific'));
    modeScanBtn.addEventListener('click', () => toggleModeWrapper('scan'));
    uploadToggleBtn.addEventListener('click', () => toggleModeWrapper('scan'));

    // Reset scan UI to initial state
const resetScanUI = () => {
    scanDropzone.style.display = 'flex';
    scanDropzoneContent.classList.remove('hidden');
    scanPreview.classList.add('hidden');
    // No scanModal event needed; UI reset handled here
    scanProcessing.classList.add('hidden');
    scanResult.classList.add('hidden');
    scanProgressFill.style.width = '0%';
    scanPreviewImg.src = '';
    scanRecognizedExpr = '';
};

    // Drag & drop handlers
    scanDropzone.addEventListener('click', (e) => {
        if (e.target.closest('.scan-remove-btn')) return;
        scanFileInput.click();
    });

    scanDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        scanDropzone.classList.add('drag-over');
    });

    scanDropzone.addEventListener('dragleave', () => {
        scanDropzone.classList.remove('drag-over');
    });

    scanDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        scanDropzone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) handleScanFile(file);
    });

    scanFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleScanFile(file);
        scanFileInput.value = '';
    });

    scanRemoveBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetScanUI();
        playTactileClick();
    });

    // Handle uploaded file → show preview → run OCR
    const handleScanFile = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            scanPreviewImg.src = e.target.result;
            scanDropzoneContent.classList.add('hidden');
            scanPreview.classList.remove('hidden');
            playTactileClick();
            // Auto-start OCR after short delay
            setTimeout(() => runOCR(e.target.result), 400);
        };
        reader.readAsDataURL(file);
    };

    // Run Tesseract OCR
    const runOCR = async (imageData) => {
        scanDropzone.style.display = 'none';
        scanProcessing.classList.remove('hidden');
        scanProgressFill.style.width = '0%';
        scanProgressLabel.textContent = 'Loading OCR engine...';

        try {
            const result = await Tesseract.recognize(imageData, 'eng', {
                logger: (m) => {
                    if (m.status === 'recognizing text') {
                        const pct = Math.round(m.progress * 100);
                        scanProgressFill.style.width = pct + '%';
                        scanProgressLabel.textContent = `Recognizing... ${pct}%`;
                    } else if (m.status === 'loading language traineddata') {
                        scanProgressFill.style.width = '15%';
                        scanProgressLabel.textContent = 'Loading language data...';
                    } else if (m.status === 'initializing api') {
                        scanProgressFill.style.width = '30%';
                        scanProgressLabel.textContent = 'Initializing engine...';
                    }
                }
            });

            scanProgressFill.style.width = '100%';
            scanProgressLabel.textContent = 'Done!';

            const rawText = result.data.text.trim();
            const cleanedExpr = cleanOCRExpression(rawText);

            setTimeout(() => {
                scanProcessing.classList.add('hidden');
                showScanResult(cleanedExpr);
            }, 300);

        } catch (err) {
            console.error('OCR error:', err);
            scanProcessing.classList.add('hidden');
            showScanResult('');
        }
    };

    // Clean OCR text into a math expression
    const cleanOCRExpression = (raw) => {
        const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
        let bestLine = '';
        let bestScore = -1;
        for (const line of lines) {
            const digits    = (line.match(/[0-9]/g) || []).length;
            const operators = (line.match(/[+\-*/=÷×^%]/g) || []).length;
            const mathFuncs = (line.match(/\b(sin|cos|tan|log|ln|sqrt|pi|exp|mod)\b/gi) || []).length * 3;
            // Count truly non-math characters: remove all valid math chars first, then count leftovers
            const stripped  = line
                .replace(/\b(sin|cos|tan|log|ln|sqrt|pi|exp|mod)\b/gi, '')  // remove known func names
                .replace(/[0-9+\-*/=÷×^%!().,' \t]/g, '');                  // remove valid chars
            const nonMath   = stripped.length;
            const score = digits * 2 + operators * 3 + mathFuncs - nonMath * 5;
            if (score > bestScore) {
                bestScore = score;
                bestLine  = line;
            }
        }

        // Fallback: if no line looks math-like, combine all lines and try once more
        if (bestScore < 1) {
            const combined  = lines.join(' ');
            const hasDigits = /[0-9]/.test(combined);
            const hasOp     = /[+\-*/=÷×^%]/.test(combined);
            if (hasDigits || hasOp) {
                bestLine  = combined;
            } else {
                return '';
            }
        }

        let text = bestLine;

        // Fix common OCR symbol misreads
        text = text.replace(/[xX×]/g, '*');
        text = text.replace(/÷/g, '/');
        text = text.replace(/[−–—]/g, '-');
        text = text.replace(/[{}[\]]/g, m => (m === '{' || m === '[') ? '(' : ')');
        text = text.replace(/[,،]/g, '.');            // comma as decimal point

        // Fix common OCR digit/letter confusion (O→0, I/l→1) in numeric context
        text = text.replace(/(^|[+\-*/^%()=\s])([OI])(?![a-zA-Z])/g,
            (_, prefix, letter) => prefix + (letter === 'O' ? '0' : '1'));
        text = text.replace(/(^|[+\-*/^%()=\s])(l)(?![a-zA-Z])/g,
            (_, prefix) => prefix + '1');
        text = text.replace(/([0-9]|\.|\))([OI])(?![a-zA-Z])/g,
            (_, prev, letter) => prev + (letter === 'O' ? '0' : '1'));
        text = text.replace(/([0-9]|\.|\))(l)(?![a-zA-Z])/g,
            (_, prev) => prev + '1');

        // Remove equals sign and everything after (we calculate ourselves)
        text = text.replace(/=.*$/, '').trim();

        // Normalise known function names to lowercase
        text = text.replace(/\b(sin|cos|tan|log|ln|sqrt|pi|exp|mod)\b/gi,
            m => m.toLowerCase());

        // Tokenise: keep only valid math tokens, drop everything else
        const tokenRegex = /(\d+\.?\d*|\.\d+|sin|cos|tan|log|ln|sqrt|pi|exp|mod|[+\-*/^%!().])/gi;
        const validTokens = [];
        let mtch;
        while ((mtch = tokenRegex.exec(text)) !== null) {
            validTokens.push(mtch[0]);
        }
        text = validTokens.join('');

        // Must contain at least one digit to be a valid expression
        if (!/\d/.test(text)) return '';

        // Remove leading/trailing operators
        text = text.replace(/^[+*/^%]+/, '').replace(/[+\-*/^%]+$/, '');

        return text.trim();
    };

    // Show result after OCR
    const showScanResult = (expr) => {
        scanResult.classList.remove('hidden');
        scanRecognizedExpr = expr;

        if (!expr || expr.length < 1) {
            scanResultExpression.textContent = 'No math expression found in image';
            scanResultAnswer.textContent = '—';
            scanResultAnswer.classList.add('error');
            scanResultAnswer.style.fontSize = '1.2rem';
            return;
        }

        scanResultExpression.textContent = formatDisplay(expr);
        scanResultAnswer.classList.remove('error');
        scanResultAnswer.style.fontSize = '';

        // Try to evaluate
        try {
            let evalExpr = expr;
            const openP = (evalExpr.match(/\(/g) || []).length;
            const closeP = (evalExpr.match(/\)/g) || []).length;
            if (openP > closeP) evalExpr += ')'.repeat(openP - closeP);

            const sanitized = prepareExpression(evalExpr);
            const result = runParser(sanitized);

            if (result === null || isNaN(result) || !isFinite(result)) {
                scanResultAnswer.textContent = 'Could not solve';
                scanResultAnswer.classList.add('error');
                scanResultAnswer.style.fontSize = '1.2rem';
            } else {
                scanResultAnswer.textContent = formatResult(result.toString());
            }
        } catch (e) {
            scanResultAnswer.textContent = 'Could not solve';
            scanResultAnswer.classList.add('error');
            scanResultAnswer.style.fontSize = '1.2rem';
        }
    };

    // Use result in calculator
    scanUseBtn.addEventListener('click', () => {
        if (scanRecognizedExpr) {
            inputExpression = scanRecognizedExpr;
            displayExpression = scanRecognizedExpr;
            isEvaluated = false;
            updateDisplay();
        }
        toggleModeWrapper('standard');
        playTactileClick();
    });

    scanRetryBtn.addEventListener('click', () => {
        resetScanUI();
        playTactileClick();
    });

    // Initialize application settings
    initApp();
});
