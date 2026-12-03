/* Early bootstrap: theme sync, React Virtual DOM safety patch for Google Translate, and Google Translate init */
(function () {
  try {
    var savedTheme = localStorage.getItem('lw365_theme');
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  } catch (e) {}

  if (typeof Node === 'function' && Node.prototype) {
    var originalRemoveChild = Node.prototype.removeChild;
    Node.prototype.removeChild = function (child) {
      if (child.parentNode !== this) {
        return child;
      }
      return originalRemoveChild.apply(this, arguments);
    };

    var originalInsertBefore = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function (newNode, referenceNode) {
      if (referenceNode && referenceNode.parentNode !== this) {
        return newNode;
      }
      return originalInsertBefore.apply(this, arguments);
    };
  }
})();

function googleTranslateElementInit() {
  if (window.google && window.google.translate) {
    new window.google.translate.TranslateElement(
      {
        pageLanguage: 'th',
        includedLanguages: 'th,en',
        autoDisplay: false,
      },
      'google_translate_element'
    );
  }
}
