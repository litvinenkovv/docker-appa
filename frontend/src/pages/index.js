import TableView from "../components/TableView";

export default function Home() {
  return <TableView apiUrl={process.env.NEXT_PUBLIC_API_URL} initialPerPage={20} />;
}