// items.js
var ItemsPage = (function () {

    function render() {
        var html = "";
        Excel.data.items.forEach(function (it) {
            html += '<div class="itemRow">' +
                '<div class="itemInfo">' + it.itemNo + ' - ' + it.itemName + ' (Stock: ' + it.remainingUnits + ')</div>' +
                '<button class="editBtnSmall" onclick="ItemsPage.openEditModal(\'' + it.itemNo + '\')">Edit</button>' +
                '<button class="delBtnSmall" onclick="ItemsPage.deleteItem(\'' + it.itemNo + '\')">Delete</button>' +
                '</div>';
        });
        document.getElementById("itemsList").innerHTML = html || "<p>No items yet.</p>";
    }

    function openAddModal() {
        var body =
            '<input type="text" id="modalItemName" placeholder="Item name" style="width:100%;padding:10px;margin-bottom:8px;">' +
            '<input type="number" id="modalItemPrice" placeholder="Unit price" style="width:100%;padding:10px;margin-bottom:8px;">' +
            '<input type="number" id="modalItemQty" placeholder="Stock quantity" style="width:100%;padding:10px;">';
        Modal.open("Add New Item", body, function () {
            var name = document.getElementById("modalItemName").value.trim();
            var price = parseFloat(document.getElementById("modalItemPrice").value) || 0;
            var qty = parseInt(document.getElementById("modalItemQty").value) || 0;
            if (!name) { alert("Item name required"); return; }

            var newItem = {
                itemNo: Excel.nextItemNo(),
                itemName: name,
                unitPrice: price,
                itemStock: qty,
                soldUnits: 0,
                remainingUnits: qty
            };
            Excel.data.items.push(newItem);
            persistAndRender();
        });
    }

    function openEditModal(itemNo) {
        var it = Excel.data.items.find(function (i) { return i.itemNo === itemNo; });
        if (!it) return;
        var body =
            '<input type="text" id="modalItemName" value="' + it.itemName + '" style="width:100%;padding:10px;margin-bottom:8px;">' +
            '<input type="number" id="modalItemPrice" value="' + it.unitPrice + '" placeholder="Unit price" style="width:100%;padding:10px;margin-bottom:8px;">' +
            '<input type="number" id="modalItemQty" value="' + it.itemStock + '" placeholder="Stock quantity" style="width:100%;padding:10px;">';
        Modal.open("Edit Item", body, function () {
            var name = document.getElementById("modalItemName").value.trim();
            var price = parseFloat(document.getElementById("modalItemPrice").value) || 0;
            var qty = parseInt(document.getElementById("modalItemQty").value) || 0;
            if (!name) { alert("Item name required"); return; }

            it.itemName = name;
            it.unitPrice = price;
            it.itemStock = qty;
            it.soldUnits = 0; // per spec: editing resets SoldUnits
            it.remainingUnits = qty;
            persistAndRender();
        });
    }

    function deleteItem(itemNo) {
        if (!confirm("Delete this item?")) return;
        Excel.data.items = Excel.data.items.filter(function (i) { return i.itemNo !== itemNo; });
        persistAndRender();
    }

    function persistAndRender() {
        UI.loading(true);
        Excel.persist(function (primaryOk, backupOk) {
            UI.loading(false);
            if (!primaryOk) alert("Warning: could not save to storage!");
            render();
        });
    }

    return { render: render, openAddModal: openAddModal, openEditModal: openEditModal, deleteItem: deleteItem };
})();
