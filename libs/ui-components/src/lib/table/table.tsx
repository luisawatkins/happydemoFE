import { TableProps, Table as ReactTable } from 'react-bootstrap';
import styles from './table.module.scss';

export function Table(props: TableProps) {
  return (
    <div className={`${styles['table-container']}`}>
      <ReactTable
        responsive
        className="forceTableStyle table_table-container__va7n5"
        {...props}
      >
        {props.children}
      </ReactTable>
    </div>
  );
}

export default Table;
