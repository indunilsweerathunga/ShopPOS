// printer.js
// Sends ESC/POS commands to a Bluetooth thermal receipt printer.
// Uses cordova-plugin-bluetooth-serial.
//
// NOTE: LINE_WIDTH assumes a 58mm-roll portable printer (32 characters per
// line). If your printer uses 80mm paper, change this to 48.

var Printer = (function () {

    var LINE_WIDTH = 32;
    var connectedAddress = null;

    function listPaired(onDone, onError) {
        if (!window.bluetoothSerial) { onError && onError("Bluetooth plugin not available"); return; }
        bluetoothSerial.list(onDone, onError);
    }

    function connect(address, onDone, onError) {
        bluetoothSerial.connect(address, function () {
            connectedAddress = address;
            onDone();
        }, onError);
    }

    // ---- ESC/POS byte builders ----
    function bytes() {
        var arr = [];
        return {
            push: function (b) { if (Array.isArray(b)) { arr = arr.concat(b); } else { arr.push(b); } return this; },
            text: function (str) {
                for (var i = 0; i < str.length; i++) arr.push(str.charCodeAt(i) & 0xFF);
                return this;
            },
            line: function (str) { this.text(str); arr.push(10); return this; },
            toBuffer: function () { return new Uint8Array(arr).buffer; }
        };
    }

    function padLine(left, right) {
        var space = LINE_WIDTH - left.length - right.length;
        if (space < 1) space = 1;
        return left + new Array(space + 1).join(" ") + right;
    }

    function centerText(str) {
        if (str.length >= LINE_WIDTH) return str;
        var pad = Math.floor((LINE_WIDTH - str.length) / 2);
        return new Array(pad + 1).join(" ") + str;
    }

    function money(n) {
        return (Math.round(n * 100) / 100).toFixed(2);
    }

    // billItems: [{name, qty, price}], bill: {billNumber, date, time, total, discountLabel}
    function buildReceipt(shopSettings, billItems, bill) {
        var b = bytes();
        b.push([0x1B, 0x40]); // init

        b.push([0x1B, 0x61, 0x01]); // center
        b.push([0x1B, 0x45, 0x01]); // bold on
        b.line(shopSettings.shopName || "");
        b.push([0x1B, 0x45, 0x00]); // bold off
        if (shopSettings.shopAddress) b.line(shopSettings.shopAddress);
        if (shopSettings.shopPhone) b.line(shopSettings.shopPhone);

        b.push([0x1B, 0x61, 0x00]); // left align
        b.line(new Array(LINE_WIDTH + 1).join("-"));

        billItems.forEach(function (it) {
            var lineTotal = it.qty * it.price;
            b.line(it.name);
            b.line(padLine("  " + it.qty + " x " + money(it.price), money(lineTotal)));
        });

        b.line(new Array(LINE_WIDTH + 1).join("-"));
        if (bill.discountLabel) {
            b.line(padLine("Discount", bill.discountLabel));
        }
        b.push([0x1B, 0x45, 0x01]);
        b.line(padLine("TOTAL", money(bill.total)));
        b.push([0x1B, 0x45, 0x00]);
        b.line(new Array(LINE_WIDTH + 1).join("-"));

        b.line("Bill No: " + bill.billNumber);
        b.line(bill.date + "  " + bill.time);

        b.push([0x1B, 0x61, 0x01]); // center
        b.line("");
        b.line("Thank you!");
        b.line("Come again!");
        b.line("");
        b.line("");
        b.line("");

        return b.toBuffer();
    }

    function printReceipt(shopSettings, billItems, bill, onDone, onError) {
        if (!connectedAddress) {
            if (!shopSettings.printerAddress) { onError && onError("No printer selected"); return; }
            connect(shopSettings.printerAddress, function () {
                sendReceipt(shopSettings, billItems, bill, onDone, onError);
            }, onError);
        } else {
            sendReceipt(shopSettings, billItems, bill, onDone, onError);
        }
    }

    function sendReceipt(shopSettings, billItems, bill, onDone, onError) {
        var buffer = buildReceipt(shopSettings, billItems, bill);
        bluetoothSerial.write(buffer, onDone, onError);
    }

    return {
        listPaired: listPaired,
        connect: connect,
        printReceipt: printReceipt
    };
})();
