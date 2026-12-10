import React, { Fragment } from "react";
import { Col, Card, CardHeader, Table, Input } from "reactstrap";
import { FaSearch, FaTimes } from "react-icons/fa";
import { H5 } from "../../../AbstractElements";
import "./TableComponent.css";

const TableComponent = ({
  title,
  headers,
  tableBody,
  isSearch,
  searchText,
  onSearch,
}) => {
  return (
    <Fragment>
      <Col sm="12" md={12} xs={12}>
        <Card className="admin-table-card">
          {(title || isSearch) && (
            <CardHeader className="admin-table-card__header">
              <div>
                {title ? (
                  <H5 className="admin-table-card__title">{title}</H5>
                ) : null}
              </div>
              {isSearch && (
                <div className="admin-table-search">
                  <FaSearch className="admin-table-search__icon" />
                  <Input
                    name="search"
                    type="text"
                    value={searchText}
                    onChange={onSearch}
                    className="admin-table-search__input"
                    placeholder="Search here - Name, ID, Status..."
                  />
                  {searchText && (
                    <button
                      type="button"
                      className="admin-table-search__clear"
                      onClick={() => onSearch({ target: { value: "" } })}
                      title="Clear search"
                      aria-label="Clear search"
                    >
                      <FaTimes size={10} />
                    </button>
                  )}
                </div>
              )}
            </CardHeader>
          )}

          <div className="admin-table-responsive">
            <Table hover={true} className="admin-data-table">
              <thead>
                <tr>
                  {headers.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              {tableBody}
            </Table>
          </div>
        </Card>
      </Col>
    </Fragment>
  );
};

export default TableComponent;
