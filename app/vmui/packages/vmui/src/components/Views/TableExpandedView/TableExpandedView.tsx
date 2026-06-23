import { FC, useMemo, useState } from "preact/compat";
import { InstantMetricResult } from "../../../api/types";
import { useSortedCategories } from "../../../hooks/useSortedCategories";
import Alert from "../../Main/Alert/Alert";
import Button from "../../Main/Button/Button";
import { ArrowDropDownIcon } from "../../Main/Icons";
import classNames from "classnames";
import "./style.scss";

interface Props {
  data: InstantMetricResult[];
  displayColumns?: string[];
}

const TableExpandedView: FC<Props> = ({ data, displayColumns }) => {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const sortedColumns = useSortedCategories(data, displayColumns);

  const rows = useMemo(() => data?.map((d, i) => {
    const visibleKeys = new Set(sortedColumns.map(c => c.key));
    const hiddenFields = Object.entries(d.metric).filter(([k]) => !visibleKeys.has(k));
    return {
      index: i,
      cells: sortedColumns.map(c => d.metric[c.key] ?? "-"),
      value: d.value ? d.value[1] : "-",
      hiddenFields,
    };
  }), [data, sortedColumns]);

  const toggleRow = (index: number) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
  };

  if (!rows.length) return <Alert variant="warning">No data to show</Alert>;

  const colCount = sortedColumns.length + 2; // chevron + columns + value

  return (
    <div className="vm-table-expanded-view">
      <table className="vm-table">
        <thead className="vm-table-header">
          <tr className="vm-table__row vm-table__row_header">
            <td className="vm-table-cell vm-table-cell_header vm-table-cell_chevron"/>
            {sortedColumns.map((col, i) => (
              <td
                className="vm-table-cell vm-table-cell_header"
                key={i}
              >
                {col.key}
              </td>
            ))}
            <td className="vm-table-cell vm-table-cell_header vm-table-cell_right">Value</td>
          </tr>
        </thead>
        <tbody className="vm-table-body">
          {rows.map((row) => {
            const isExpanded = expandedRows.has(row.index);
            const hasHidden = row.hiddenFields.length > 0;
            return (
              <>
                <tr
                  className={classNames({
                    "vm-table__row": true,
                    "vm-table__row_expandable": hasHidden,
                    "vm-table__row_expanded": isExpanded,
                  })}
                  key={row.index}
                  onClick={() => hasHidden && toggleRow(row.index)}
                >
                  <td className="vm-table-cell vm-table-cell_chevron">
                    {hasHidden && (
                      <Button
                        variant="text"
                        color="gray"
                        size="small"
                        startIcon={(
                          <div className={classNames({
                            "vm-table-expanded-view__chevron": true,
                            "vm-table-expanded-view__chevron_open": isExpanded,
                          })}>
                            <ArrowDropDownIcon/>
                          </div>
                        )}
                        ariaLabel={isExpanded ? "collapse row" : "expand row"}
                      />
                    )}
                  </td>
                  {row.cells.map((cell, i) => (
                    <td
                      className="vm-table-cell vm-table-cell_no-wrap"
                      key={i}
                    >
                      {cell}
                    </td>
                  ))}
                  <td className="vm-table-cell vm-table-cell_right vm-table-cell_no-wrap">
                    {row.value}
                  </td>
                </tr>
                {isExpanded && (
                  <tr
                    className="vm-table__row vm-table__row_detail"
                    key={`${row.index}-detail`}
                  >
                    <td
                      className="vm-table-cell vm-table-cell_detail"
                      colSpan={colCount}
                    >
                      <table className="vm-table-expanded-view__detail-table">
                        <tbody>
                          {row.hiddenFields.map(([key, val]) => (
                            <tr key={key}>
                              <td className="vm-table-expanded-view__detail-key">{key}</td>
                              <td className="vm-table-expanded-view__detail-value">{val}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TableExpandedView;
