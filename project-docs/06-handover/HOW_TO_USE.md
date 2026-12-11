# How to Use & Update Your Website

Welcome! Your website lives inside the `coffee-shop-website/` folder (7 files total). You can edit any text or link with a plain text editor (Notepad, VS Code, etc.) and re-upload or push to GitHub.

## Where to Edit Common Items
| What to change | File | What to search for in the file | Notes |
|---|---|---|---|
| **Menu items & prices (Drinks)** | `coffee-shop-website/menu.html` | `id="drinks-heading"` | Each item is an `<article class="menu-card">` with `<h3>`, `<span class="menu-price">`, and `<p>` |
| **Menu items & prices (Pastries)** | `coffee-shop-website/menu.html` | `id="pastries-heading"` | Same card structure |
| **Opening hours (Home)** | `coffee-shop-website/index.html` | `<ul class="hours-list">` | Update the `<li>` items inside |
| **Opening hours (Contact)** | `coffee-shop-website/contact.html` | `<strong>Hours:</strong>` | Keep consistent with `index.html` |
| **Address, Phone, Email** | `coffee-shop-website/contact.html` | `class="contact-info-list"` | Update both visible text and `tel:` / `mailto:` links |
| **Google Map location** | `coffee-shop-website/contact.html` | `class="map-frame"` | Update the `q=` query in both `<iframe>` `src` and `Open in Google Maps` link |
| **Social media links** | All 5 `.html` files | `class="social-links"` | Update `facebook.com`, `instagram.com`, and `twitter.com` URLs |
| **Gallery images** | `coffee-shop-website/gallery.html` | `class="gallery-grid"` | Replace `<img src="...">` URL and `alt="..."` description |
| **Team members** | `coffee-shop-website/about.html` | `class="team-grid"` | Update `<h3>` name, `.team-role`, and SVG initials (`JS`, `JD`, `SJ`) |
| **Colors (Brown/Cream/Text)** | `coffee-shop-website/style.css` | `:root {` | Update `--primary`, `--secondary`, `--text`, `--white` |
