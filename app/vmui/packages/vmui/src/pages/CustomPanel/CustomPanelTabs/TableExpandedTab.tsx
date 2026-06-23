import { FC } from "react";
import { InstantMetricResult } from "../../../api/types";
import { createPortal, useMemo, useState } from "preact/compat";
import TableExpandedView from "../../../components/Views/TableExpandedView/TableExpandedView";
import TableSettings from "../../../components/Table/TableSettings/TableSettings";
import { getColumns } from "../../../hooks/useSortedCategories";

type Props = {
  liveData: InstantMetricResult[];
  controlsRef: React.RefObject<HTMLDivElement>;
}

const TableExpandedTab: FC<Props> = ({ liveData, controlsRef }) => {
  const [displayColumns, setDisplayColumns] = useState<string[]>();

  const columns = useMemo(() => getColumns(liveData || []).map(c => c.key), [liveData]);

  const controls = (
    <TableSettings
      columns={columns}
      selectedColumns={displayColumns}
      onChangeColumns={setDisplayColumns}
    />
  );

  return (
    <>
      {controlsRef.current && createPortal(controls, controlsRef.current)}
      <TableExpandedView
        data={liveData}
        displayColumns={displayColumns}
      />
    </>
  );
};

export default TableExpandedTab;
