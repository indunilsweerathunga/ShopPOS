// ui.js
var UI = (function () {

    var pages = ["home", "cashier", "items", "accounts", "settings"];
    var titles = { home: "Shop POS", cashier: "Cashier", items: "Add or Remove Items", accounts: "Accounts", settings: "Settings" };

    function showPage(name) {
        pages.forEach(function (p) {
            document.getElementById("page-" + p).style.display = (p === name) ? "block" : "none";
        });
        document.getElementById("pageTitle").innerText = titles[name];
        document.getElementById("btnBack").style.display = (name === "home") ? "none" : "inline-block";

        if (name === "items") ItemsPage.render();
        if (name === "cashier") Cashier.render();
        if (name === "settings") SettingsPage.render();
    }

    function goHome() { showPage("home"); }

    function loading(show) {
        document.getElementById("loadingOverlay").style.display = show ? "flex" : "none";
    }

    function setStatus(msg) {
        document.getElementById("statusLine").innerText = msg;
    }

    return { showPage: showPage, goHome: goHome, loading: loading, setStatus: setStatus };
})();

// ---- Generic modal (used for add/edit item, edit settings field) ----
var Modal = (function () {
    var onConfirmCb = null;
    var onCancelCb = null;

    function open(title, bodyHtml, onConfirm, onCancel) {
        document.getElementById("modalTitle").innerText = title;
        document.getElementById("modalBody").innerHTML = bodyHtml;
        onConfirmCb = onConfirm;
        onCancelCb = onCancel;
        document.getElementById("modalOverlay").style.display = "flex";
    }

    function close() {
        document.getElementById("modalOverlay").style.display = "none";
        onConfirmCb = null;
        onCancelCb = null;
    }

    function confirm() {
        var cb = onConfirmCb;
        close();
        if (cb) cb();
    }

    function cancel() {
        var cb = onCancelCb;
        close();
        if (cb) cb();
    }

    return { open: open, close: close, confirm: confirm, cancel: cancel };
})();
