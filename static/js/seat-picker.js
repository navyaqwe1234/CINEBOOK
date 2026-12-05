(function () {
    const grid = document.getElementById("seat-grid");
    if (!grid) return;

    const rows = parseInt(grid.dataset.rows, 10);
    const cols = parseInt(grid.dataset.cols, 10);
    const price = parseFloat(grid.dataset.price);
    const booked = JSON.parse(grid.dataset.booked || "[]");
    const bookedSet = new Set(booked.map((s) => `${s.row}-${s.col}`));

    const selected = new Set();
    const rowLabels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    const seatsInput = document.getElementById("seats-input");
    const selectedCount = document.getElementById("selected-count");
    const totalPrice = document.getElementById("total-price");
    const bookBtn = document.getElementById("book-btn");

    function updateSummary() {
        const count = selected.size;
        selectedCount.textContent = count;
        totalPrice.textContent = `₹${count * price}`;
        bookBtn.disabled = count === 0;
        seatsInput.value = [...selected].join(",");
    }

    function toggleSeat(row, col, btn) {
        const key = `${row}-${col}`;
        if (bookedSet.has(key)) return;

        if (selected.has(key)) {
            selected.delete(key);
            btn.classList.remove("selected");
            btn.classList.add("available");
        } else {
            selected.add(key);
            btn.classList.remove("available");
            btn.classList.add("selected");
        }
        updateSummary();
    }

    for (let r = 1; r <= rows; r++) {
        const rowEl = document.createElement("div");
        rowEl.className = "seat-row";

        const label = document.createElement("span");
        label.className = "row-label";
        label.textContent = rowLabels[r - 1] || r;
        rowEl.appendChild(label);

        for (let c = 1; c <= cols; c++) {
            const key = `${r}-${c}`;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "seat";
            btn.textContent = c;

            if (bookedSet.has(key)) {
                btn.classList.add("booked");
                btn.disabled = true;
            } else {
                btn.classList.add("available");
                btn.addEventListener("click", () => toggleSeat(r, c, btn));
            }

            rowEl.appendChild(btn);
        }

        const labelRight = document.createElement("span");
        labelRight.className = "row-label";
        labelRight.textContent = rowLabels[r - 1] || r;
        rowEl.appendChild(labelRight);

        grid.appendChild(rowEl);
    }

    updateSummary();
})();
