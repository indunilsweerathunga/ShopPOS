// excel.js
// In-memory data model, backed by an .xlsx workbook with three sheets:
//   Sheet01  -> stock items   (ItemNo, ItemName, UnitPrice, ItemStock, SoldUnites, RemainingUnits)
//   Sheet02  -> bills         (Date, Time, BillNumber, Items, Quantities, Discounts, Total)
//   Settings -> key/value rows for shop details, printer, and the next bill number

var Excel = (function () {

    var data = {
        items: [],      // [{itemNo, itemName, unitPrice, itemStock, soldUnits, remainingUnits}]
        bills: [],      // [{date, time, billNumber, items, quantities, discounts, total}]
        settings: {
            shopName: "My Shop",
            shopPhone: "",
            shopAddress: "",
            printerAddress: "",
            printerName: "",
            nextBillNumber: 1
        }
    };

    function itemsFromRows(rows) {
        return rows.map(function (r) {
            return {
                itemNo: String(r.ItemNo || ""),
                itemName: String(r.ItemName || ""),
                unitPrice: parseFloat(r.UnitPrice) || 0,
                itemStock: parseInt(r.ItemStock) || 0,
                soldUnits: parseInt(r.SoldUnites) || 0,
                remainingUnits: parseInt(r.RemainingUnits) || 0
            };
        });
    }

    function billsFromRows(rows) {
        return rows.map(function (r) {
            return {
                date: String(r.Date || ""),
                time: String(r.Time || ""),
                billNumber: String(r.BillNumber || ""),
                items: String(r.Items || ""),
                quantities: String(r.Quantities || ""),
                discounts: String(r.Discounts || ""),
                total: parseFloat(r.Total) || 0
            };
        });
    }

    function settingsFromRows(rows) {
        var s = {
            shopName: "My Shop", shopPhone: "", shopAddress: "",
            printerAddress: "", printerName: "", nextBillNumber: 1
        };
        rows.forEach(function (r) {
            if (r.Key === "shopName") s.shopName = r.Value;
            if (r.Key === "shopPhone") s.shopPhone = r.Value;
            if (r.Key === "shopAddress") s.shopAddress = r.Value;
            if (r.Key === "printerAddress") s.printerAddress = r.Value;
            if (r.Key === "printerName") s.printerName = r.Value;
            if (r.Key === "nextBillNumber") s.nextBillNumber = parseInt(r.Value) || 1;
        });
        return s;
    }

    function loadFromArrayBuffer(buffer) {
        if (!buffer) return; // fresh install, no file yet - keep defaults
        var wb = XLSX.read(buffer, { type: "array" });
        var sheet1 = wb.Sheets["Sheet01"];
        var sheet2 = wb.Sheets["Sheet02"];
        var sheet3 = wb.Sheets["Settings"];
        data.items = sheet1 ? itemsFromRows(XLSX.utils.sheet_to_json(sheet1)) : [];
        data.bills = sheet2 ? billsFromRows(XLSX.utils.sheet_to_json(sheet2)) : [];
        data.settings = sheet3 ? settingsFromRows(XLSX.utils.sheet_to_json(sheet3)) : data.settings;
    }

    function toArrayBuffer() {
        var wb = XLSX.utils.book_new();

        var itemRows = data.items.map(function (it) {
            return {
                ItemNo: it.itemNo, ItemName: it.itemName, UnitPrice: it.unitPrice,
                ItemStock: it.itemStock, SoldUnites: it.soldUnits, RemainingUnits: it.remainingUnits
            };
        });
        var sheet1 = XLSX.utils.json_to_sheet(itemRows, {
            header: ["ItemNo", "ItemName", "UnitPrice", "ItemStock", "SoldUnites", "RemainingUnits"]
        });
        XLSX.utils.book_append_sheet(wb, sheet1, "Sheet01");

        var billRows = data.bills.map(function (b) {
            return {
                Date: b.date, Time: b.time, BillNumber: b.billNumber,
                Items: b.items, Quantities: b.quantities, Discounts: b.discounts, Total: b.total
            };
        });
        var sheet2 = XLSX.utils.json_to_sheet(billRows, {
            header: ["Date", "Time", "BillNumber", "Items", "Quantities", "Discounts", "Total"]
        });
        XLSX.utils.book_append_sheet(wb, sheet2, "Sheet02");

        var settingsRows = [
            { Key: "shopName", Value: data.settings.shopName },
            { Key: "shopPhone", Value: data.settings.shopPhone },
            { Key: "shopAddress", Value: data.settings.shopAddress },
            { Key: "printerAddress", Value: data.settings.printerAddress },
            { Key: "printerName", Value: data.settings.printerName },
            { Key: "nextBillNumber", Value: data.settings.nextBillNumber }
        ];
        var sheet3 = XLSX.utils.json_to_sheet(settingsRows, { header: ["Key", "Value"] });
        XLSX.utils.book_append_sheet(wb, sheet3, "Settings");

        return XLSX.write(wb, { type: "array", bookType: "xlsx" });
    }

    // Persist current in-memory data to both storage locations.
    function persist(onDone) {
        var buffer = toArrayBuffer();
        Storage.saveDual(buffer, function (primaryOk, backupOk) {
            onDone && onDone(primaryOk, backupOk);
        });
    }

    function findItem(codeOrName) {
        var q = String(codeOrName).trim().toLowerCase();
        return data.items.find(function (it) {
            return it.itemNo.toLowerCase() === q || it.itemName.toLowerCase() === q;
        }) || data.items.find(function (it) {
            return it.itemName.toLowerCase().indexOf(q) === 0;
        });
    }

    function nextItemNo() {
        var max = 0;
        data.items.forEach(function (it) {
            var n = parseInt(it.itemNo);
            if (!isNaN(n) && n > max) max = n;
        });
        return String(max + 1);
    }

    return {
        data: data,
        loadFromArrayBuffer: loadFromArrayBuffer,
        toArrayBuffer: toArrayBuffer,
        persist: persist,
        findItem: findItem,
        nextItemNo: nextItemNo
    };
})();
