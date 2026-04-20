// frontend/src/components/TableView.js
import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import axios from "axios";

export default function TableView({ apiUrl, initialPerPage = 10 }) {
  const API = apiUrl || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(initialPerPage);
  const [data, setData] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);

  async function fetchData({ pageToLoad = page, query = q, per = perPage } = {}) {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/items`, {
        params: {
          search: query,
          page: pageToLoad,
          limit: per
        }
      });

      const json = res.data;
      setData(json.data || []);
      setPage(json.page || pageToLoad);
      setTotalPages(json.totalPages || 1);
      setTotalItems(json.totalItems || 0);
    } catch (err) {
      console.error("Fetch error:", err);
      setData([]);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData({ pageToLoad: 1 });
  }, []);

  function onSearch(e) {
    e && e.preventDefault();
    if (q === "") return;
    setPage(1);
    fetchData({ pageToLoad: 1, query: q });
  }

  function changePage(newPage) {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    fetchData({ pageToLoad: newPage });
  }

  return (
    <div className="maintile">
      <form onSubmit={onSearch}>
        <input
          value={q}
          onChange={(e) => setQ((prev) => e.target.value)}
          placeholder="Search by words (name or description)"
        />
        <button
          type="button"
          onClick={() => {
            if (q === "") return;
            setQ("");
            setPage(1);
            fetchData(
              {
                pageToLoad: 1,
                query: ""
              });
          }}
        >Clear</button>

        <button
          type="submit"
        >Search</button>

      </form>


      <div className="button-panel">

        <div>
          <button
            onClick={() => changePage(1)}
            disabled={page <= 1}
          >{"First"}</button>

          <button
            onClick={() => changePage(page - 1)}
            disabled={page <= 1}
          >{"Prev"}</button>
        </div>

        <span className="page-info">
          <small>
            Page: {page} / {totalPages}
          </small>
        </span>

        <dev>
          <button
            onClick={() => changePage(page + 1)}
            disabled={page >= totalPages}
          >{"Next"}</button>
          <button
            onClick={() => changePage(totalPages)}
            disabled={page >= totalPages}
          >{"Last"}</button>
        </dev>

        <div>
          <small>
            <strong>Total:</strong> {totalItems}
          </small>
        </div>

        {/* <div>
          <small>Per page: {perPage}</small>
        </div> */}

        <select
          value={perPage}
          onChange={(e) => {
            setPerPage(Number(e.target.value)); fetchData({ pageToLoad: 1, per: Number(e.target.value) });
          }}
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>

      </div>

      {loading ? <div><small>Loading...</small></div> : (
        <div>
          <table
            border="1"
          >
            <thead>
              <tr>
                <th className="t-header">ID</th>
                <th className="t-header vertical-divider">Name</th>
                <th className="t-header vertical-divider">Description</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan="3" className="no-results">No results</td></tr>
              ) : data.map(item => (
                <tr key={item.id} className="row">
                  <td className="id-cell"><small>{item.id}</small></td>
                  <td><small>{item.name}</small></td>
                  <td><small>{item.description}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

TableView.propTypes = {
  apiUrl: PropTypes.string,
  initialPerPage: PropTypes.number
};
