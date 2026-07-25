// cashier.js
var Cashier = (function () {

    var currentBill = []; // [{itemNo, name, qty, price}]

    function render() {
        renderBillList();
        document.getElementById("itemInput").value = "";
        document.getElementById("qtyInput").value = "";
        document.getElementById("itemSuggest").style.display = "none";
        setTimeout(function () { document.getElementById("itemInput").focus(); }, 100);
    }

    function renderBillList() {
        var html = "";
        var total = 0;
        currentBill.forEach(function (line, idx) {
            var subtotal = line.qty * line.price;
            total += subtotal;
            html += '<div class="billItemRow">' +
                '<span>' + line.name + ' (x' + line.qty + ') - ' + subtotal.toFixed(2) + '</span>' +
                '<button class="delBtn" onclick="Cashier.removeLine(' + idx + ')">Delete</button>' +
                '</div>';
        });
        document.getElementById("billList").innerHTML = html;
        document.getElementById("billTotal").innerText = total.toFixed(2);
    }

    function removeLine(idx) {
        currentBill.splice(idx, 1);
        renderBillList();
    }

    function clearBill() {
        currentBill = [];
        renderBillList();
    }

    function showSuggestions(query) {
        var box = document.getElementById("itemSuggest");
        if (!query) { box.style.display = "none"; return; }
        var q = query.toLowerCase();
        var matches = Excel.data.items.filter(function (it) {
            return it.itemName.toLowerCase().indexOf(q) !== -1 || it.itemNo.toLowerCase().indexOf(q) !== -1;
        }).slice(0, 6);
        if (matches.length === 0) { box.style.display = "none"; return; }
        box.innerHTML = matches.map(function (it) {
            return '<div class="suggestItem" onclick="Cashier.pickSuggestion(\'' + it.itemNo + '\')">' +
                it.itemName + ' (Stock: ' + it.remainingUnits + ')</div>';
        }).join("");
        box.style.display = "block";
    }

    function pickSuggestion(itemNo) {
        var it = Excel.data.items.find(function (i) { return i.itemNo === itemNo; });
        if (!it) return;
        document.getElementById("itemInput").value = it.itemName;
        document.getElementById("itemSuggest").style.display = "none";
        document.getElementById("qtyInput").focus();
    }

    function onItemEnter() {
        var val = document.getElementById("itemInput").value.trim();
        if (!val) return;
        var it = Excel.findItem(val);
        if (!it) {
            alert("Item not found: " + val);
            return;
        }
        document.getElementById("itemInput").value = it.itemName;
        document.getElementById("itemInput").dataset.itemNo = it.itemNo;
        document.getElementById("itemSuggest").style.display = "none";
        document.getElementById("qtyInput").focus();
    }

    function onQtyEnter() {
        var itemInput = document.getElementById("itemInput");
        var qtyVal = parseFloat(document.getElementById("qtyInput").value);
        var name = itemInput.value.trim();
        if (!name || !qtyVal || qtyVal <= 0) return;

        var it = Excel.findItem(name);
        if (!it) { alert("Item not found: " + name); return; }
        if (qtyVal > it.remainingUnits) {
            if (!confirm("Only " + it.remainingUnits + " left in stock. Add anyway?")) return;
        }

        currentBill.push({ itemNo: it.itemNo, name: it.itemName, qty: qtyVal, price: it.unitPrice });
        renderBillList();

        itemInput.value = "";
        document.getElementById("qtyInput").value = "";
        itemInput.focus();
    }

    function saveAndPrint() {
        if (currentBill.length === 0) { alert("Bill is empty"); return; }

        UI.loading(true);

        var now = new Date();
        var billNumber = String(Excel.data.settings.nextBillNumber);
        var dateStr = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
        var timeStr = pad2(now.getHours()) + ":" + pad2(now.getMinutes());

        var total = currentBill.reduce(function (s, l) { return s + l.qty * l.price; }, 0);

        // Update stock levels
        currentBill.forEach(function (line) {
            var it = Excel.data.items.find(function (i) { return i.itemNo === line.itemNo; });
            if (it) {
                it.soldUnits += line.qty;
                it.remainingUnits = it.itemStock - it.soldUnits;
            }
        });

        // Record the bill
        Excel.data.bills.push({
            date: dateStr,
            time: timeStr,
            billNumber: billNumber,
            items: currentBill.map(function (l) { return l.name; }).join(", "),
            quantities: currentBill.map(function (l) { return l.qty; }).join(", "),
            discounts: "",
            total: total
        });
        Excel.data.settings.nextBillNumber = Excel.data.settings.nextBillNumber + 1;

        Excel.persist(function (primaryOk, backupOk) {
            UI.loading(false);
            if (!primaryOk) {
                alert("Could not save bill to storage!");
                return;
            }
            Printer.printReceipt(Excel.data.settings, currentBill,
                { billNumber: billNumber, date: dateStr, time: timeStr, total: total },
                function () {
                    clearBill();
                }, function (err) {
                    alert("Bill saved, but printing failed: " + err);
                    clearBill();
                });
        });
    }

    function pad2(n) { return (n < 10 ? "0" : "") + n; }

    return {
        render: render, removeLine: removeLine, clearBill: clearBill,
        onItemEnter: onItemEnter, onQtyEnter: onQtyEnter,
        showSuggestions: showSuggestions, pickSuggestion: pickSuggestion,
        saveAndPrint: saveAndPrint
    };
})();
