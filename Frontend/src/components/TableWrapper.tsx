import React from "react";

interface TableWrapperProps {
  children: React.ReactNode;
}

const TableWrapper: React.FC<TableWrapperProps> = ({ children }) => {
  return (
    <div
      style={{
        width: "100%",
        overflowX: "auto",
        overflowY: "auto",
        WebkitOverflowScrolling: "touch",
        marginBottom: "1rem",
      }}
      className="table-wrapper"
    >
      {children}
    </div>
  );
};

export default TableWrapper;
