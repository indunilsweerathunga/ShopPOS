// accounts.js
var Accounts = (function () {

    function toDate(str) { return new Date(str + "T00:00:00"); }

    function rangeFor(kind) {
        var now = new Date();
        var start, end;
        if (kind === "today") {
            start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            end = new Date(start); end.setDate(end.getDate() + 1);
        } else if (kind === "week") {
            var day = now.getDay(); // 0=Sun
            start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
            end = new Date(start); end.setDate(end.getDate() + 7);
        } else if (kind === "month") {
            start = new Date(now.getFullYear(), now.getMonth(), 1);
            end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        }
        return { start: start, end: end };
    }

    function summarize(start, end) {
        var bills = Excel.data.bills.filter(function (b) {
            var d = toDate(b.date);
            return d >= start && d < end;
        });
        var revenue = bills.reduce(function (s, b) { return s + b.total; }, 0);
        var itemCount = bills.reduce(function (s, b) {
            var qtys = b.quantities.split(",").map(function (q) { return parseFloat(q) || 0; });
            return s + qtys.reduce(function (a, q) { return a + q; }, 0);
        }, 0);
        return { billCount: bills.length, revenue: revenue, itemCount: itemCount, bills: bills };
    }

    function renderResult(label, summary) {
        var html = '<h3>' + label + '</h3>' +
            '<p>Bills: ' + summary.billCount + '</p>' +
            '<p>Revenue: ' + summary.revenue.toFixed(2) + '</p>' +
            '<p>Items sold: ' + summary.itemCount + '</p>';
        document.getElementById("accountsResult").innerHTML = html;
    }

    function show(kind) {
        document.getElementById("customRangeRow").style.display = (kind === "other") ? "block" : "none";
        if (kind === "other") { document.getElementById("accountsResult").innerHTML = ""; return; }
        var r = rangeFor(kind);
        renderResult(kind.charAt(0).toUpperCase() + kind.slice(1), summarize(r.start, r.end));
    }

    function showCustom() {
        var from = document.getElementById("dateFrom").value;
        var to = document.getElementById("dateTo").value;
        if (!from || !to) { alert("Select both dates"); return; }
        var start = toDate(from);
        var end = toDate(to); end.setDate(end.getDate() + 1); // inclusive
        renderResult(from + " to " + to, summarize(start, end));
    }

    return { show: show, showCustom: showCustom };
})();
