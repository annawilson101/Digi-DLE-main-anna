const cellStyle = {
  border: "1px solid #ddd",
  padding: "4px 8px",
  fontSize: "11px",
  textAlign: "left",
} as const;

const headerStyle = {
  border: "1px solid #ddd",
  padding: "4px 8px",
  fontSize: "11px",
  textAlign: "left",
  background: "#f5f5f5",
} as const;


export function ResultTable(props: {
  result: {
    columns: string[];
    values: (string | number | boolean | null)[][];
  };
}) {
  const result = props.result;

  const headerCells = [];
  for (const name of result.columns) {
    headerCells.push(
      <th key={name} style={headerStyle}>
        {name}
      </th>
    );
  }

  const bodyRows = [];
  for (let i = 0; i < result.values.length; i++) {
    const row = result.values[i];
    const cells = [];

    for (let j = 0; j < row.length; j++) {
      let text = row[j];
      if (text === null) {
        text = "NULL";
      }
      cells.push(
        <td key={j} style={cellStyle}>
          {text}
        </td>
      );
    }

    bodyRows.push(<tr key={i}>{cells}</tr>);
  }return (
    <table style={{ borderCollapse: "collapse", width: "100%" }}>
      <thead>
        <tr>{headerCells}</tr>
      </thead>
      <tbody>{bodyRows}</tbody>
    </table>
  );

  
}