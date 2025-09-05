import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Card, H4, P, Div, Table } from '@hd/ui-components';
import styles from './history.module.scss';
import { Row, Col } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { FetchPaymentHistoryDetails } from '../../../store/settings/actions';
import { useAuth } from '../../../containers/auth-scree/auth-provider/AuthProvider';
import { useNavigate } from 'react-router-dom';
import Image from 'react-bootstrap/Image';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import { Tooltip, OverlayTrigger } from 'react-bootstrap';

// Updated interfaces to match the new API response
interface PaymentItem {
  card_last4: string;
  id: string;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
  payment_method: string;
  plan_id: string;
}

interface PaginationData {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface PaymentHistoryResponse {
  success: boolean;
  data: {
    items: PaymentItem[];
    pagination: PaginationData;
  };
  message?: string;
}

// Custom hooks for better separation of concerns
const usePaymentHistory = () => {
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getPaymentHistoryResponse = useAppSelector(
    (state) => state.settingReducer.getPaymentHistoryResponse
  );

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  const fetchPaymentHistory = useCallback(
    async (page: number = 1, limit: number = 10) => {
      if (
        !session?.access_token ||
        !getUserDetailsResponse?.defaultWorkspace?.id
      ) {
        setError('Missing authentication or workspace information');
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        await dispatch(
          FetchPaymentHistoryDetails(
            session.access_token,
            getUserDetailsResponse.defaultWorkspace.id,
            page,
            limit
          )
        );
      } catch (err) {
        setError('Failed to fetch payment history');
        console.error('Error fetching payment history:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [
      session?.access_token,
      getUserDetailsResponse?.defaultWorkspace?.id,
      dispatch,
    ]
  );

  return {
    paymentHistoryResponse: getPaymentHistoryResponse,
    isLoading,
    error,
    fetchPaymentHistory,
  };
};

const usePdfDownload = () => {
  const { session } = useAuth();
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadInvoice = useCallback(
    async (paymentId: string) => {
      if (!session?.access_token) {
        alert('Not authenticated');
        return;
      }

      setIsDownloading(true);
      try {
        const response = await fetch(
          `https://apidev.happydemo.io/api/secure/user/payments/invoice/${paymentId}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          }
        );
        if (!response.ok) {
          throw new Error('Failed to fetch invoice');
        }
        const blob = await response.blob();

        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `invoice-${paymentId}.pdf`;
        link.click();

        URL.revokeObjectURL(link.href);
      } catch (error) {
        console.error('Error downloading invoice:', error);
        alert('Error downloading invoice');
      } finally {
        setIsDownloading(false);
      }
    },
    [session?.access_token]
  );

  return { downloadInvoice, isDownloading };
};

// Utility functions
const formatAmount = (amount: number, currency: string): string => {
  if (amount === 0) return 'Free';
  return `$${(amount / 100).toFixed(2)}`;
};

const formatDate = (dateString: string): string => {
  try {
    return new Date(dateString).toLocaleDateString('en-IN');
  } catch {
    return 'N/A';
  }
};

const formatStatus = (status: string): string => {
  return status?.replace('_', ' ').toUpperCase() || 'N/A';
};

const getStatusClassName = (status: string): string => {
  return `status-${status?.toLowerCase().replace('_', '-') || 'unknown'}`;
};

const capitalize = (text: string): string => {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

// Component for individual table row
interface PaymentRowProps {
  item: PaymentItem;
  onDownload: (paymentId: string) => void;
  isDownloading: boolean;
}

const PaymentRow: React.FC<PaymentRowProps> = ({
  item,
  onDownload,
  isDownloading,
}) => {
  const downloadTooltip = useMemo(
    () => (
      <Tooltip id={`download-tooltip-${item.id}`}>
        {item.status === 'succeeded'
          ? 'Download Invoice'
          : 'Download only available for successful payments'}
      </Tooltip>
    ),
    [item.id, item.status]
  );

  const isDownloadDisabled =
    item.status !== 'succeeded' || !item.id || isDownloading;

  return (
    <tr key={item.id}>
      <td className={styles['col-invoice']} title={item.id || 'N/A'}>
        <p className="mb-0 fw-normal whitespace-nowrap">
          {item.id
            ? item.id.length > 20
              ? item.id.slice(0, 20) + '...'
              : item.id
            : 'N/A'}
        </p>
      </td>
      <td className={styles['col-invoice']}>
        <p className="fw-normal text-truncate mb-0">{item.plan_id || 'N/A'}</p>
      </td>
      <td className={styles['col-amount']}>
        {formatAmount(item.amount, item.currency)}
      </td>
      <td className={`${styles['col-date']} whitespace-nowrap`}>
        {formatDate(item.created_at)}
      </td>
      <td className={styles['col-date']}>
        {item.payment_method || 'Not specified'}
      </td>
      <td className={styles['col-invoice']}>{item.card_last4 || 'N/A'}</td>
      <td className={styles['col-status']}>
        {/* <span
          className={`${styles['status-badge']} ${
            styles[getStatusClassName(item.status)]
          } p-0`}
        >
          {formatStatus(item.status)}
        </span> */}
        <span
          className={`${
            item.status === 'succeeded'
              ? 'badge-success'
              : item.status === 'failed'
              ? 'badge-danger'
              : item.status === 'initiated'
              ? 'badge-warning'
              : ''
          } whitespace-nowrap`}
        >
          {capitalize(item.status)}
        </span>
      </td>
      <td className={styles['col-action']}>
        <div className="text-center">
          <OverlayTrigger
            placement="top"
            delay={{ show: 200, hide: 100 }}
            overlay={downloadTooltip}
          >
            <span
              style={{
                cursor: isDownloadDisabled ? 'not-allowed' : 'pointer',
              }}
            >
              <button
                className={`${styles['download-button']} p-2`}
                onClick={() => onDownload(item.id)}
                aria-label="Download invoice"
                disabled={isDownloadDisabled}
              >
                <Image
                  src="../assets/icons/download.png"
                  className="w-[15px]"
                  alt="Download Icon"
                />
              </button>
            </span>
          </OverlayTrigger>
        </div>
      </td>
    </tr>
  );
};

// Loading state component
const LoadingRow: React.FC = () => (
  <tr>
    <td colSpan={8} className={styles['loading-row']}>
      <div className="d-flex justify-content-center align-items-center p-4">
        <div className="spinner-border text-primary me-2" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        Loading payment history...
      </div>
    </td>
  </tr>
);

// Error state component
const ErrorRow: React.FC<{ error: string }> = ({ error }) => (
  <tr>
    <td colSpan={8} className={styles['error-row']}>
      <div className="text-center text-danger p-4">
        <strong>Error:</strong> {error}
      </div>
    </td>
  </tr>
);

// Empty state component
const EmptyRow: React.FC = () => (
  <tr>
    <td colSpan={8} className={styles['empty-row']}>
      <div className="text-center text-muted p-4">
        <p className="mb-0">No payment history available</p>
      </div>
    </td>
  </tr>
);

// Pagination component
interface PaginationControlsProps {
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}

const PaginationControls: React.FC<PaginationControlsProps> = ({
  pagination,
  onPageChange,
  isLoading,
}) => {
  if (pagination.totalPages <= 1) return null;

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(
      1,
      pagination.currentPage - Math.floor(maxVisiblePages / 2)
    );
    let endPage = Math.min(
      pagination.totalPages,
      startPage + maxVisiblePages - 1
    );

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // Add first page and ellipsis if needed
    if (startPage > 1) {
      pages.push(
        <span
          key={1}
          className={`${styles['page-number']} ${
            1 === pagination.currentPage ? styles['active'] : ''
          }`}
          onClick={() => onPageChange(1)}
        >
          1
        </span>
      );
      if (startPage > 2) {
        pages.push(
          <span key="ellipsis-start" className={styles['ellipsis']}>
            ...
          </span>
        );
      }
    }

    // Add visible page numbers
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <span
          key={i}
          className={`${styles['page-number']} ${
            i === pagination.currentPage ? styles['active'] : ''
          }`}
          onClick={() => onPageChange(i)}
        >
          {i}
        </span>
      );
    }

    // Add last page and ellipsis if needed
    if (endPage < pagination.totalPages) {
      if (endPage < pagination.totalPages - 1) {
        pages.push(
          <span key="ellipsis-end" className={styles['ellipsis']}>
            ...
          </span>
        );
      }
      pages.push(
        <span
          key={pagination.totalPages}
          className={`${styles['page-number']} ${
            pagination.totalPages === pagination.currentPage
              ? styles['active']
              : ''
          }`}
          onClick={() => onPageChange(pagination.totalPages)}
        >
          {pagination.totalPages}
        </span>
      );
    }

    return pages;
  };

  return (
    <div className={styles['pagination-controls']}>
      <div className={styles['pagination-info']}>
        Showing {(pagination.currentPage - 1) * pagination.itemsPerPage + 1} to{' '}
        {Math.min(
          pagination.currentPage * pagination.itemsPerPage,
          pagination.totalItems
        )}{' '}
        of {pagination.totalItems} entries
      </div>
      <div className={styles['pagination-buttons']}>
        <button
          onClick={() => onPageChange(pagination.currentPage - 1)}
          disabled={!pagination.hasPreviousPage || isLoading}
          className={styles['pagination-button']}
          aria-label="Previous page"
        >
          <IoIosArrowBack />
        </button>
        <div className={styles['pagination-numbers']}>
          {renderPageNumbers()}
        </div>
        <button
          onClick={() => onPageChange(pagination.currentPage + 1)}
          disabled={!pagination.hasNextPage || isLoading}
          className={styles['pagination-button']}
          aria-label="Next page"
        >
          <IoIosArrowForward />
        </button>
      </div>
    </div>
  );
};

// Main component
export const HistoryTable: React.FC = () => {
  const { paymentHistoryResponse, isLoading, error, fetchPaymentHistory } =
    usePaymentHistory();
  const { downloadInvoice, isDownloading } = usePdfDownload();

  const [pagination, setPagination] = useState<PaginationData>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // Parse the payment history response
  const { paymentData, paginationData } = useMemo(() => {
    if (!paymentHistoryResponse || typeof paymentHistoryResponse !== 'object') {
      return { paymentData: [], paginationData: null };
    }

    const response = paymentHistoryResponse as PaymentHistoryResponse;
    return {
      paymentData: response.data?.items || [],
      paginationData: response.data?.pagination || null,
    };
  }, [paymentHistoryResponse]);

  // Update local pagination state when response changes
  useEffect(() => {
    if (paginationData) {
      setPagination(paginationData);
    }
  }, [paginationData]);

  // Fetch data on mount and when pagination changes
  useEffect(() => {
    fetchPaymentHistory(pagination.currentPage, pagination.itemsPerPage);
  }, [pagination.currentPage, pagination.itemsPerPage, fetchPaymentHistory]);

  const handlePageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 1 && newPage <= pagination.totalPages && !isLoading) {
        setPagination((prev) => ({ ...prev, currentPage: newPage }));
      }
    },
    [pagination.totalPages, isLoading]
  );

  const renderTableBody = () => {
    if (isLoading) {
      return <LoadingRow />;
    }

    if (error) {
      return <ErrorRow error={error} />;
    }

    if (!paymentData || paymentData.length === 0) {
      return <EmptyRow />;
    }

    return paymentData.map((item) => (
      <PaymentRow
        key={item.id}
        item={item}
        onDownload={downloadInvoice}
        isDownloading={isDownloading}
      />
    ));
  };

  return (
    <Div className={styles['BillingContainer']}>
      <Row>
        <Col>
          <Table responsive>
            <thead>
              <tr>
                <th className={styles['col-invoice']}>Payment ID</th>
                <th className={styles['col-invoice']}>Plan</th>
                <th className={styles['col-amount']}>Amount</th>
                <th className={styles['col-date']}>Date</th>
                <th className={styles['col-date']}>Payment Method</th>
                <th className={styles['col-invoice']}>Card Number</th>
                <th className={styles['col-status']}>Status</th>
                <th className={styles['col-action']}>Invoice</th>
              </tr>
            </thead>
            <tbody>{renderTableBody()}</tbody>
          </Table>

          <PaginationControls
            pagination={pagination}
            onPageChange={handlePageChange}
            isLoading={isLoading}
          />
        </Col>
      </Row>
    </Div>
  );
};

export default HistoryTable;
