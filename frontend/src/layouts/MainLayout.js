import styles from './MainLayout.module.css';

export default function MainLayout({ children }) {
  const currentYear = new Date().getFullYear();
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        Example - PostgreSQL, page pagination
      </header>
      <main className={styles.main}>
        <div>
          {children}
        </div>
      </main>
      <footer className={styles.footer}>
        <p>© {currentYear}</p>
      </footer>
    </div>
  );
}