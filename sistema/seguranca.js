(function () {
    "use strict";

    document.addEventListener("contextmenu", function (e) {
        e.preventDefault();
        return false;
    }, true);

    document.addEventListener("mousedown", function (e) {
        if (e.button === 0) {
            const tag = e.target.tagName;
            const ehInterativo =
                tag === "BUTTON" ||
                tag === "INPUT" ||
                tag === "TEXTAREA" ||
                e.target.closest(".card-fase") ||
                e.target.closest("#lousa-flutuante");
            if (!ehInterativo) {
                e.preventDefault();
            }
        }
    }, true);

    document.addEventListener("selectstart", function (e) {
        if (e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
            e.preventDefault();
        }
    }, true);

    document.addEventListener("dragstart", function (e) {
        e.preventDefault();
    }, true);

    document.addEventListener("keydown", function (e) {
        const tecla = (e.key || "").toUpperCase();
        const ctrlOuCmd = e.ctrlKey || e.metaKey;

        if (
            e.key === "F12" ||
            (ctrlOuCmd && e.shiftKey && ["I", "J", "C", "K"].includes(tecla)) ||
            (ctrlOuCmd && ["U", "S", "P"].includes(tecla))
        ) {
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
    }, true);
})();
