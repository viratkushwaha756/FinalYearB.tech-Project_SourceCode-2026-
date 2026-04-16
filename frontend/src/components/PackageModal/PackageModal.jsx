import React from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../Modal/Modal.jsx';
import './PackageModal.css';

const PackageModal = ({ isOpen, onClose, packages = [] }) => {
  const navigate = useNavigate();

  const handlePurchase = (packageId) => {
    onClose();
    navigate(`/purchase-package/${packageId}`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Premium Package" size="xl">
      <div className="package-modal-content">
        <table className="package-comparison-table">
          <thead>
            <tr>
              <th>Services</th>
              <th className="text-center">Free Plan</th>
              <th className="text-center">Freemium Plan</th>
              <th className="text-center">Premium Plan</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>No. Of Contact Owner View</td>
              <td className="text-center">3 Contacts</td>
              <td className="text-center">12 Contacts</td>
              <td className="text-center">18 Contacts</td>
            </tr>
            <tr>
              <td>Priority Customer Support</td>
              <td className="text-center"><i className="fa fa-check text-success"></i></td>
              <td className="text-center"><i className="fa fa-check text-success"></i></td>
              <td className="text-center"><i className="fa fa-check text-success"></i></td>
            </tr>
            <tr>
              <td>50% Refund guarantee if not satisfied</td>
              <td className="text-center"><i className="fa fa-times text-danger"></i></td>
              <td className="text-center"><i className="fa fa-check text-success"></i></td>
              <td className="text-center"><i className="fa fa-check text-success"></i></td>
            </tr>
            <tr>
              <td>Pricing</td>
              <td className="text-center">Free</td>
              <td className="text-center">₹499</td>
              <td className="text-center">₹899</td>
            </tr>
            <tr>
              <td></td>
              <td className="text-center">
                <button className="btn btn-success" disabled>Current Plan</button>
              </td>
              <td className="text-center">
                <button
                  className="btn btn-success"
                  onClick={() => handlePurchase(5)}
                >
                  Buy
                </button>
              </td>
              <td className="text-center">
                <button
                  className="btn btn-success"
                  onClick={() => handlePurchase(6)}
                >
                  Buy
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Modal>
  );
};

export default PackageModal;

