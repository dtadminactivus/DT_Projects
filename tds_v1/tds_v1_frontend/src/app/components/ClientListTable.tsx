import { Client } from '@app/core/models/client';
import dayjs from 'dayjs';
import Link from 'next/link';
import DataTable, { TableColumn, TableStyles } from 'react-data-table-component';

interface ClientListTableProps {
  className?: string
  clients: Client[]
}

const customStyles:TableStyles = {
  header: {
    style: {
      fontWeight:"bolder",
      textAlign: "center",
    },
  },

  headCells: {
    style: {
      textTransform: "uppercase", 
    },
  },
};

function handleGetClientListColumbs() {
  const CLIENT_TABLE_COLS: TableColumn<Client>[] = [
    {
      name: "ID",
      selector: row => row._id,
      sortable: true,
    },
    {
      name: "Name",
      selector: row => row.name,
      sortable: true,
    },
    {
      name: "Email",
      selector: row => row.email,
      sortable: true,
    },
    {
      name: "Contact Number",
      selector: row => row.contactNumber,
    },
    {
      name: "Role",
      selector: row => row.role,
    },
    {
      name: "Created At",
      selector: row => dayjs(row.createdAt).format('MMMM D, YYYY HH:mm:ss'),
    },
    {
      name: "Actions",
      cell: row => (<Link href={`/add-employee/${row._id}`}>
        <button className='p-2 bg-primary-color text-white rounded-md'>Add Employee</button>
      </Link>)
    }
  ]
  return CLIENT_TABLE_COLS
}

export default function ClientListTable({ className, clients }: ClientListTableProps) {

  return (
    <div className={`mt-4 border border-gray-300 rounded-md ${className}`}
    >
      <DataTable
        columns={handleGetClientListColumbs()}
        data={clients}
        pagination
        customStyles={customStyles}
      />
    </div>)
}