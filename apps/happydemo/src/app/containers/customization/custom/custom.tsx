import { Button, Col, H4, H6, Image, Row, Modal, Table } from '@hd/ui-components';
import { useState } from 'react';
import styles from './custom.module.scss';

export interface CustomProps {}

export function Custom(props: CustomProps) {
  const [showModal, setShowModal] = useState(false);
  const [showDnsSetupModal, setShowDnsSetupModal] = useState(false);
  const [customDomain, setCustomDomain] = useState("");
  const [selectedProtocol, setSelectedProtocol] = useState('http://');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [domainHistory, setDomainHistory] = useState<any[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [domainToDelete, setDomainToDelete] = useState<any>(null);

  const [dnsInfo] = useState({
    type: "CNAME",
    name: "@",
    target: "frontend-loadbalancer-431364733.ap-south-1.elb.amazonaws.com",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Simulating API call
      const fullDomain = selectedProtocol + customDomain;
      
      // Add the domain to history for demo
      setDomainHistory(prev => [...prev, {
        id: Date.now(),
        domain: fullDomain,
        isAssigned: true
      }]);

      setCustomDomain("");
      setShowModal(false);
      setShowDnsSetupModal(true);
    } catch (err: any) {
      setError("Failed to add domain");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDomain = async () => {
    try {
      // Simulating API call
      setDomainHistory(prev => prev.filter(domain => domain.id !== domainToDelete.id));
      setShowDeleteModal(false);
      setDomainToDelete(null);
    } catch (err: any) {
      setError("Failed to delete domain");
    }
  };

  return (
    <div className={styles['container']}>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          {error}
          <button
            className="absolute top-0 right-0 px-4 py-3"
            onClick={() => setError(null)}
          >
            <span className="sr-only">Close</span>
            <span className="text-2xl">&times;</span>
          </button>
        </div>
      )}

<div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 w-full pointer-events-none user-select-none opacity-60">
      <Row className='mb-2'>
        <Col sm='12'>
          <div className={styles['flexDiv']}>
            <H4 className={'text-lg font-medium'}>Custom Domain Management</H4>
            {/* <Image src='../assets/icons/group 2025.svg' alt="Custom Domain Icon"/> */}
          </div>
          <H6 className="mb-4 text-xs">Maintain brand identity by using your own domain when sharing a HappyDemo with customers.</H6>
          <Button 
            className={'w-auto'} 
            variant='primary'
            onClick={() => setShowModal(true)}
            disabled={isLoading}
          >
            {isLoading ? "Processing..." : "Connect Domain"}
          </Button>

          <div className="mt-4">
            <H4 className="mb-3">Domain History</H4>
            <Table>
              <thead>
                <tr>
                  <th>Domain</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {domainHistory.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-center">No domains found</td>
                  </tr>
                ) : (
                  domainHistory.map((domain) => (
                    <tr key={domain.id}>
                      <td>{domain.domain}</td>
                      <td>
                        <span className={domain.isAssigned ? 'text-success' : 'text-denger'}>
                          {domain.isAssigned ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <Button
                          variant="denger"
                          size="sm"
                          onClick={() => {
                            setDomainToDelete(domain);
                            setShowDeleteModal(true);
                          }}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </Col>
      </Row>
      </div>

      <Modal show={showModal} onClose={() => setShowModal(false)}>
        <Modal.Header>
          <div className="flex justify-between items-center w-full">
            <H4>Add New Domain</H4>
            <Button variant="none" onClick={() => setShowModal(false)} className="text-2xl leading-none">&times;</Button>
          </div>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Domain</label>
              <div className="flex gap-2">
                <select
                  value={selectedProtocol}
                  onChange={(e) => setSelectedProtocol(e.target.value)}
                  className="w-[100px] border rounded px-2 py-1"
                >
                  <option value="http://">http://</option>
                  <option value="https://">https://</option>
                </select>
                <input
                  type="text"
                  value={customDomain}
                  onChange={(e) => {
                    const value = e.target.value.replace(/^(https?:\/\/)/, '');
                    setCustomDomain(value);
                  }}
                  placeholder="Enter custom domain"
                  required
                  className="flex-1 border rounded px-2 py-1"
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={isLoading}>
                {isLoading ? "Adding..." : "Add Domain"}
              </Button>
            </div>
          </form>
        </Modal.Body>
      </Modal>

      <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <Modal.Header>
          <div className="flex justify-between items-center w-full">
            <H4>Delete Domain</H4>
            <Button variant="none" onClick={() => setShowDeleteModal(false)} className="text-2xl leading-none">&times;</Button>
          </div>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this domain? This action cannot be undone.</p>
          <p className="text-denger">{domainToDelete?.domain}</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="denger" onClick={handleDeleteDomain}>
              Delete
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal show={showDnsSetupModal} onClose={() => setShowDnsSetupModal(false)} className="w-[800px] max-w-[90vw]">
        <Modal.Header>
          <div className="flex justify-between items-center w-full">
            <H4>Finish Domain Setup</H4>
            <Button variant="none" onClick={() => setShowDnsSetupModal(false)} className="text-2xl leading-none">&times;</Button>
          </div>
        </Modal.Header>
        <Modal.Body className="overflow-x-auto">
          <p className="mb-4">
            Thanks for adding your custom domain. To finish connecting your domain, 
            please update the CNAME record for your domain by visiting your DNS provider 
            or domain registrar.
          </p>

          <H4 className="mb-3">DNS Settings</H4>
          <Table className="min-w-full">
            <thead>
              <tr>
                <th className="w-1/5">Type</th>
                <th className="w-1/5">Name</th>
                <th className="w-3/5">Target</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="break-normal">{dnsInfo.type}</td>
                <td className="break-normal">{dnsInfo.name}</td>
                <td className="break-all">{dnsInfo.target}</td>
              </tr>
            </tbody>
          </Table>

          <div className="mt-4">
            <H4 className="mb-3">Important Notes:</H4>
            <ul className="list-disc pl-5">
              <li>Make sure to set up the CNAME record exactly as shown above</li>
              <li>Remove any existing A or AAAA records for this domain</li>
              <li>If using Cloudflare, you can keep the "Orange Cloud" or Proxy Status enabled for additional security</li>
              <li>Some DNS providers may not allow @ as a CNAME record - in this case, please contact our support</li>
            </ul>
          </div>

          <div className="mt-4">
            <p>
              DNS changes can take up to 24 hours to propagate worldwide. We will 
              automatically verify your DNS change and send you an email once it's ready.
            </p>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default Custom;