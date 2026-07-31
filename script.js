(function() {
            'use strict';

            // ── DOM refs ──
            const dropdown = document.getElementById('customDropdown');
            const trigger = document.getElementById('dropdownTrigger');
            const menu = document.getElementById('dropdownMenu');
            const arrow = document.getElementById('arrowIcon');
            const selectedLabel = document.getElementById('selectedLabel');
            const displayValue = document.getElementById('displayValue');

            const options = menu.querySelectorAll('.dropdown-option');

            let isOpen = false;
            let selectedOption = null; // DOM element

            // ── helpers ──
            function closeDropdown() {
                isOpen = false;
                menu.classList.remove('open');
                arrow.classList.remove('open');
                trigger.setAttribute('aria-expanded', 'false');
            }

            function openDropdown() {
                isOpen = true;
                menu.classList.add('open');
                arrow.classList.add('open');
                trigger.setAttribute('aria-expanded', 'true');
                // focus first option for keyboard navigation
                const first = menu.querySelector('.dropdown-option');
                if (first) first.focus();
            }

            function toggleDropdown() {
                if (isOpen) {
                    closeDropdown();
                    trigger.focus();
                } else {
                    openDropdown();
                }
            }

            // ── select an option ──
            function selectOption(optionEl) {
                if (!optionEl) return;

                // remove previous selection
                if (selectedOption) {
                    selectedOption.classList.remove('selected');
                    selectedOption.removeAttribute('aria-selected');
                }

                selectedOption = optionEl;
                selectedOption.classList.add('selected');
                selectedOption.setAttribute('aria-selected', 'true');

                // get data
                const value = selectedOption.dataset.value || '';
                const icon = selectedOption.dataset.icon || '';
                const text = selectedOption.textContent.trim().replace(/[✓]/g, '').trim();

                // update trigger label
                selectedLabel.textContent = text;
                selectedLabel.classList.remove('placeholder');

                // update display panel
                if (icon) {
                    displayValue.innerHTML = `<span class="icon">${icon}</span> ${text}`;
                } else {
                    displayValue.textContent = text;
                }
                displayValue.classList.remove('empty');

                // close dropdown
                closeDropdown();
                trigger.focus();
            }

            // ── reset to placeholder ──
            function resetSelection() {
                if (selectedOption) {
                    selectedOption.classList.remove('selected');
                    selectedOption.removeAttribute('aria-selected');
                    selectedOption = null;
                }
                selectedLabel.textContent = 'Choose an option…';
                selectedLabel.classList.add('placeholder');
                displayValue.textContent = '—';
                displayValue.classList.add('empty');
            }

            // ── trigger click ──
            trigger.addEventListener('click', function(e) {
                e.preventDefault();
                toggleDropdown();
            });

            // ── option click ──
            options.forEach(opt => {
                opt.addEventListener('click', function(e) {
                    e.stopPropagation();
                    selectOption(this);
                });

                // keyboard: Enter / Space on option
                opt.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectOption(this);
                    }
                    // arrow keys handled by roving tabindex below
                });
            });

            // ── keyboard: trigger ──
            trigger.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleDropdown();
                }
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (!isOpen) openDropdown();
                    // focus first/last option
                    const items = menu.querySelectorAll('.dropdown-option');
                    if (items.length) {
                        if (e.key === 'ArrowDown') {
                            items[0].focus();
                        } else {
                            items[items.length - 1].focus();
                        }
                    }
                }
                if (e.key === 'Escape') {
                    if (isOpen) {
                        closeDropdown();
                        trigger.focus();
                    }
                }
            });

            // ── roving tabindex for options ──
            function setupRovingTabindex() {
                const items = menu.querySelectorAll('.dropdown-option');
                items.forEach((item, index) => {
                    item.setAttribute('tabindex', index === 0 ? '0' : '-1');
                });
            }
            setupRovingTabindex();

            // ── arrow key navigation inside menu ──
            menu.addEventListener('keydown', function(e) {
                const items = menu.querySelectorAll('.dropdown-option');
                if (!items.length) return;

                const current = document.activeElement;
                let currentIdx = -1;
                items.forEach((el, i) => {
                    if (el === current) currentIdx = i;
                });

                const isArrow = e.key === 'ArrowDown' || e.key === 'ArrowUp';
                if (isArrow) {
                    e.preventDefault();
                    let nextIdx = currentIdx;
                    if (e.key === 'ArrowDown') {
                        nextIdx = (currentIdx + 1) % items.length;
                    } else {
                        nextIdx = (currentIdx - 1 + items.length) % items.length;
                    }
                    items[nextIdx].focus();
                }

                if (e.key === 'Home') {
                    e.preventDefault();
                    items[0].focus();
                }
                if (e.key === 'End') {
                    e.preventDefault();
                    items[items.length - 1].focus();
                }

                if (e.key === 'Escape') {
                    closeDropdown();
                    trigger.focus();
                }

                // Enter / Space on option is handled per-option
            });

            // ── close on outside click ──
            document.addEventListener('click', function(e) {
                if (!dropdown.contains(e.target)) {
                    if (isOpen) {
                        closeDropdown();
                    }
                }
            });

            // ── close on scroll outside (optional) ──
            window.addEventListener('scroll', function() {
                if (isOpen) {
                    // only close if the dropdown is not visible in viewport
                    const rect = dropdown.getBoundingClientRect();
                    const menuRect = menu.getBoundingClientRect();
                    if (menuRect.bottom < 0 || menuRect.top > window.innerHeight) {
                        closeDropdown();
                    }
                }
            }, { passive: true });

            // ── preserve selection on re-render (demo: pre-select React) ──
            // Select "React" by default
            const defaultOption = menu.querySelector('.dropdown-option[data-value="react"]');
            if (defaultOption) {
                selectOption(defaultOption);
            }

            // ── expose for debugging (optional) ──
            window.__dropdown = {
                selectOption,
                resetSelection,
                open: openDropdown,
                close: closeDropdown,
                toggle: toggleDropdown,
            };

        })();