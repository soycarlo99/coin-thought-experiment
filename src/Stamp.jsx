const MAX_LISTED = 3;

/** The record stamped for the coin, or tied coins, that lasted longest. */
function Stamp({ ids, streak }) {
  const listed = ids.slice(0, MAX_LISTED).map((id) => id + 1).join(", ");
  const more = ids.length - MAX_LISTED;
  return (
    <div className="stamp">
      <p>{ids.length === 1 ? "Last coin standing" : "Last coins standing"}</p>
      <p className="stamp-number">
        No. {listed}
        {more > 0 && ` and ${more} more`}
      </p>
      <p>
        {streak} heads in a row
        {streak > 0 && `, 1 in ${(2 ** streak).toLocaleString("en")}`}
      </p>
    </div>
  );
}

export default Stamp;
