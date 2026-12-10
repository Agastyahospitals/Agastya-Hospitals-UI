import React from "react";
import { Card, Col, Table } from "reactstrap";
import "./tableSkeleton.css";
import "./TableComponent.css";

const TableSkeleton = ({ rows = 5, columns = 4 }) => {
  const safeRows = Number(rows) > 0 ? Number(rows) : 5;
  const safeColumns = Number(columns) > 0 ? Number(columns) : 4;

  return (
    <Col sm="12" md="12" xs="12">
      <Card className="admin-table-card">
        <div className="admin-table-responsive">
          <Table className="admin-data-table">
            <thead>
              <tr>
                {Array.from({ length: safeColumns }).map((_, i) => (
                  <th key={i}>
                    <div className="table_skeleton table_skeleton-header"></div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: safeRows }).map((_, rowIndex) => (
                <tr key={rowIndex}>
                  {Array.from({ length: safeColumns }).map((_, colIndex) => (
                    <td key={colIndex}>
                      <div className="table_skeleton table_skeleton-cell"></div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </Col>
  );
};

export default TableSkeleton;
