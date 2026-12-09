import styles from "./kartu.module.css";

// TODO 1.1: komponen KartuMatkul({ kode, nama, sks }) berupa <article> bergaya kartu.module.css
export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article className={styles.kartu}>
      <h3>{kode}</h3>
      <p>{nama}</p>
      <p>{sks} SKS</p>
    </article>
  );
}
