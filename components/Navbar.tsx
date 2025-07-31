import { useState } from 'react';
import Link from 'next/link';
import styles from './Navbar.module.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className={styles.nav}>
      <Link href="/" className={styles.logo}>AI Tool Hub</Link>
      {/* Desktop menu */}
      <div className={styles.menu}>
        <Link href="/" className={styles.menuLink}>Home</Link>
        <Link href="/about" className={styles.menuLink}>About Us</Link>
        <Link href="/blog" className={styles.menuLink}>Blog</Link>
        <Link href="/contact" className={styles.menuLink}>Contact</Link>
      </div>
      {/* Hamburger icon for mobile */}
      <button
        className={styles.hamburger}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Open Menu"
      >
        <span />
        <span />
        <span />
      </button>
      {/* Mobile menu drawer */}
      <div className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ''}`}>
        <button className={styles.closeBtn} onClick={() => setMenuOpen(false)} aria-label="Close Menu">
          ×
        </button>
        <Link href="/" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>Home</Link>
        <Link href="/about" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>About Us</Link>
        <Link href="/blogs" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>Blogs</Link>
        <Link href="/connect" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>Connect</Link>
      </div>
      {/* Kapanınca sayfanın geri kalanına tıklayınca menü kapansın */}
      {menuOpen && <div className={styles.backdrop} onClick={() => setMenuOpen(false)} />}
    </nav>
  );
}
