# How to Use & Update Your Website

Welcome! Your website lives inside the `coffee-shop-website/` folder (7 files total). You can edit any text or link with a plain text editor (Notepad, VS Code, etc.) and re-upload or push to GitHub.

## Where to Edit Common Items
| What to change | File | Approximate Lines | Notes |
|---|---|---|---|
| **Menu items & prices (Drinks)** | `coffee-shop-website/menu.html` | Lines 31–73 | Each item is an `<article class="menu-card">` with `<h3>`, `<span class="menu-price">`, and `<p>` |
| **Menu items & prices (Pastries)** | `coffee-shop-website/menu.html` | Lines 78–120 | Same card structure |
| **Opening hours (Home)** | `coffee-shop-website/index.html` | Lines 58–61 | `<ul class="hours-list">` |
| **Opening hours (Contact)** | `coffee-shop-website/contact.html` | Line 55 | `<li><strong>Hours:</strong> ...</li>` |
| **Address, Phone, Email** | `coffee-shop-website/contact.html` | Lines 52–54 | Update both the visible text and the `tel:` / `mailto:` links |
| **Google Map location** | `coffee-shop-website/contact.html` | Lines 62–69 | Update the `q=` query in both the `<iframe>` `src` and the `Open in Google Maps` link |
| **Social media links** | All 5 `.html` files | Footer (`<footer>`) | Update `https://www.facebook.com`, `instagram.com`, and `twitter.com` |
| **Gallery images** | `coffee-shop-website/gallery.html` | Lines 29–54 | Replace the `<img src="...">` URL and `alt="..."` description |
| **Team members** | `coffee-shop-website/about.html` | Lines 42–67 | Update `<h3>` name, `.team-role`, and SVG initials (`JS`, `JD`, `SJ`) |
| **Colors (Brown/Cream/Text)** | `coffee-shop-website/style.css` | Lines 2–7 | `:root` CSS variables (`--primary`, `--secondary`, `--text`, `--white`) |
