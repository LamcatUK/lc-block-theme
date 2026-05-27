document.addEventListener('DOMContentLoaded', function () {
	var navs = document.querySelectorAll('.lc-primary-nav');

	navs.forEach(function (nav) {
		var mobileToggle = nav.querySelector('.lc-primary-nav__mobile-toggle');
		var panel = nav.querySelector('.lc-primary-nav__panel-wrap');
		var items = nav.querySelectorAll('.menu-item-has-children');

		var closeAllSubmenus = function (exceptItem) {
			nav.querySelectorAll('.menu-item-has-children.is-open').forEach(function (openItem) {
				if (openItem !== exceptItem) {
					openItem.classList.remove('is-open');
					var openToggle = openItem.querySelector(':scope > .lc-primary-nav__link');
					if (openToggle) {
						openToggle.setAttribute('aria-expanded', 'false');
					}
				}
			});
		};

		var closeMobileNav = function () {
			nav.classList.remove('is-mobile-open');
			if (mobileToggle) {
				mobileToggle.setAttribute('aria-expanded', 'false');
			}
		};

		if (mobileToggle && panel) {
			mobileToggle.addEventListener('click', function () {
				var isOpen = nav.classList.contains('is-mobile-open');

				if (isOpen) {
					closeMobileNav();
					closeAllSubmenus();
				} else {
					nav.classList.add('is-mobile-open');
					mobileToggle.setAttribute('aria-expanded', 'true');
				}
			});
		}

		items.forEach(function (item, index) {
			var link = item.querySelector(':scope > .lc-primary-nav__link');
			var submenu = item.querySelector(':scope > .sub-menu');

			if (!link || !submenu) {
				return;
			}

			var submenuId = submenu.id || 'lc-submenu-' + index + '-' + Math.random().toString(36).slice(2, 8);
			submenu.id = submenuId;
			link.setAttribute('aria-expanded', 'false');
			link.setAttribute('aria-controls', submenuId);

			var closeSubmenu = function () {
				item.classList.remove('is-open');
				link.setAttribute('aria-expanded', 'false');
			};

			var openSubmenu = function () {
				item.classList.add('is-open');
				link.setAttribute('aria-expanded', 'true');
			};

			link.addEventListener('click', function (event) {
				var isOpen = item.classList.contains('is-open');
				var isButton = link.tagName === 'BUTTON';

				if (isButton || !isOpen) {
				event.preventDefault();
				}

				event.stopPropagation();

				closeAllSubmenus(item);

				if (isOpen) {
					closeSubmenu();
				} else {
					openSubmenu();
				}
			});

			document.addEventListener('click', function (event) {
				if (!item.contains(event.target)) {
					closeSubmenu();
				}
			});

			item.addEventListener('keydown', function (event) {
				if (event.key === 'Escape') {
					closeSubmenu();
					link.focus();
				}
			});
		});

		document.addEventListener('click', function (event) {
			if (!nav.contains(event.target)) {
				closeMobileNav();
				closeAllSubmenus();
			}
		});

		nav.addEventListener('keydown', function (event) {
			if (event.key === 'Escape') {
				closeMobileNav();
				closeAllSubmenus();
				if (mobileToggle) {
					mobileToggle.focus();
				}
			}
		});
	});
});
