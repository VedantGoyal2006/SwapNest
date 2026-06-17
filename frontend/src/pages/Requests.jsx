import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import QRGenerator from '../components/QRGenerator';
import QRScanner from '../components/QRScanner';
import { useAuth } from '../context/AuthContext';
import { 
  Clock, CheckCircle2, CreditCard, Camera, 
  HelpCircle, MessageCircle, ShieldAlert, Award, ChevronRight, X 
} from 'lucide-react';

const Requests = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('borrowing'); // 'borrowing' or 'lending'
  const [borrowingList, setBorrowingList] = useState([]);
  const [lendingList, setLendingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [activeRequest, setActiveRequest] = useState(null);
  const [showQRGenerator, setShowQRGenerator] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showComplaint, setShowComplaint] = useState(false);
  const [complaintReason, setComplaintReason] = useState('');

  const fetchRequestsHistory = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/users/history');
      if (data.success) {
        setBorrowingList(data.borrowing);
        setLendingList(data.lending);
      }
    } catch (err) {
      setError('Failed to fetch request logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequestsHistory();
  }, []);

  // Respond to request (Lender approves/rejects)
  const handleRequestRespond = async (requestId, action) => {
    try {
      const { data } = await API.put(`/requests/${requestId}/respond`, { action });
      if (data.success) {
        fetchRequestsHistory();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit response.');
    }
  };

  // Payment integration (Razorpay trigger)
  const handlePayment = async (requestItem) => {
    try {
      const { data } = await API.post('/payments/create-order', { requestId: requestItem._id });
      
      if (data.success) {
        if (data.bypass) {
          // Free item bypassed payment
          fetchRequestsHistory();
          return;
        }

        const options = {
          key: data.keyId,
          amount: data.order.amount,
          currency: data.order.currency,
          name: 'SwapNest Payments',
          description: `Security deposit & rental for ${requestItem.item.title}`,
          order_id: data.order.id,
          handler: async (response) => {
            // Send signature verify
            try {
              const verifyRes = await API.post('/payments/verify', {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                requestId: requestItem._id,
              });
              if (verifyRes.data.success) {
                fetchRequestsHistory();
              }
            } catch (err) {
              setError('Payment verification failed.');
            }
          },
          prefill: {
            name: user.name,
            email: user.email,
          },
          theme: {
            color: '#6366F1',
          },
        };

        // Open Razorpay Checkout (simulated standard window check)
        if (window.Razorpay) {
          const rzp = new window.Razorpay(options);
          rzp.open();
        } else {
          // Fallback to Developer bypass payment simulation
          handlePaymentSimulation(requestItem._id);
        }
      }
    } catch (err) {
      setError('Failed to trigger payment checkout.');
    }
  };

  // Developer bypass simulated payment
  const handlePaymentSimulation = async (requestId) => {
    try {
      const { data } = await API.post('/payments/simulate-success', { requestId });
      if (data.success) {
        fetchRequestsHistory();
      }
    } catch (err) {
      setError('Payment simulation bypass failed.');
    }
  };

  // Scanned Handover code (Borrower scans Lender's code)
  const handleVerifyHandover = async (code) => {
    try {
      const { data } = await API.post(`/requests/${activeRequest._id}/handover`, {
        handoverCode: code,
      });
      if (data.success) {
        setShowQRScanner(false);
        setActiveRequest(null);
        fetchRequestsHistory();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Handover code verification failed.');
    }
  };

  // Initiate return (Borrower wants to return)
  const handleInitiateReturn = async (requestId) => {
    try {
      const { data } = await API.post(`/requests/${requestId}/return-request`);
      if (data.success) {
        fetchRequestsHistory();
      }
    } catch (err) {
      setError('Failed to initiate return request.');
    }
  };

  // Scanned Return code (Lender scans Borrower's code)
  const handleVerifyReturn = async (code) => {
    try {
      const { data } = await API.post(`/requests/${activeRequest._id}/return-verify`, {
        returnCode: code,
      });
      if (data.success) {
        setShowQRScanner(false);
        setActiveRequest(null);
        fetchRequestsHistory();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Return code verification failed.');
    }
  };

  // Submit Complaint
  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!complaintReason.trim()) return;

    try {
      const targetUserId = activeRequest.borrower._id === user._id ? activeRequest.lender._id : activeRequest.borrower._id;
      const { data } = await API.post(`/requests/${activeRequest._id}/complain`, {
        reason: complaintReason,
        targetUserId,
      });
      if (data.success) {
        setShowComplaint(false);
        setComplaintReason('');
        setActiveRequest(null);
        alert('Complaint successfully filed. User trust score has been adjusted.');
      }
    } catch (err) {
      setError('Failed to register complaint.');
    }
  };

  return (
    <div className="min-h-screen bg-darkBg flex flex-col">
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-10 w-full flex-1 animate-fade-in space-y-6">
        <h1 className="font-outfit text-3xl font-bold text-white">Lend & Borrow requests</h1>
        <p className="text-gray-400 text-xs">
          Manage your sharing workflow, approve lending requests, make rental payments, and complete safe item handovers.
        </p>

        {error && (
          <div className="bg-red-950/40 border border-red-500/20 text-red-300 text-xs p-4 rounded-xl flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-red-400 hover:text-white"><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Tab Controls */}
        <div className="flex border-b border-darkBorder">
          <button
            onClick={() => setActiveTab('borrowing')}
            className={`py-3 px-6 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'borrowing'
                ? 'border-indigo-500 text-white'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            My Borrowings ({borrowingList.length})
          </button>
          <button
            onClick={() => setActiveTab('lending')}
            className={`py-3 px-6 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'lending'
                ? 'border-indigo-500 text-white'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            My Lendings ({lendingList.length})
          </button>
        </div>

        {/* Lists Container */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="bg-darkCard h-44 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (activeTab === 'borrowing' ? borrowingList : lendingList).length === 0 ? (
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-12 text-center text-gray-400 text-xs">
            No requests found in this tab.
          </div>
        ) : (
          <div className="space-y-4">
            {(activeTab === 'borrowing' ? borrowingList : lendingList).map((reqItem) => {
              const itemData = reqItem.item || {};
              const party = activeTab === 'borrowing' ? reqItem.lender : reqItem.borrower;
              
              return (
                <div key={reqItem._id} className="bg-darkCard border border-darkBorder rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6 hover:border-darkBorder transition-all">
                  <div className="flex gap-4">
                    {/* Item Image */}
                    <div className="w-20 h-20 bg-zinc-900 border border-darkBorder rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                      <img src={itemData.images?.[0]} alt={itemData.title} className="w-full h-full object-cover" />
                    </div>
                    {/* Text Details */}
                    <div>
                      <h3 className="font-outfit font-bold text-white text-base">{itemData.title}</h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {activeTab === 'borrowing' ? 'Lender' : 'Borrower'}: <span className="text-white font-medium">{party?.name}</span> (Trust: {party?.trustScore}%)
                      </p>
                      <p className="text-xs text-indigo-400 font-semibold mt-1">
                        Amount: ₹{(itemData.rentalFee * reqItem.duration) + itemData.securityDeposit} ({reqItem.duration} days)
                      </p>
                      
                      {/* Step Indicator status */}
                      <span className="inline-flex items-center gap-1 bg-white/5 border border-darkBorder text-gray-300 text-[10px] px-2 py-0.5 rounded-md mt-3">
                        <Clock className="w-3 h-3 text-indigo-400" />
                        Status: <span className="text-indigo-300 font-medium uppercase text-[9px]">{reqItem.status.replace('_', ' ')}</span>
                      </span>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex flex-col justify-center gap-2.5 shrink-0 md:items-end">
                    
                    {/* LENDING TAB ACTIONS */}
                    {activeTab === 'lending' && (
                      <>
                        {reqItem.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRequestRespond(reqItem._id, 'approve')}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRequestRespond(reqItem._id, 'reject')}
                              className="bg-transparent border border-darkBorder text-gray-400 hover:text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        )}

                        {reqItem.status === 'handover_pending' && (
                          <button
                            onClick={() => {
                              setActiveRequest(reqItem);
                              setShowQRGenerator(true);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-purple-glow"
                          >
                            Show Handover QR
                          </button>
                        )}

                        {reqItem.status === 'return_pending' && (
                          <button
                            onClick={() => {
                              setActiveRequest(reqItem);
                              setShowQRScanner(true);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-green-glow"
                          >
                            Verify Return QR
                          </button>
                        )}
                      </>
                    )}

                    {/* BORROWING TAB ACTIONS */}
                    {activeTab === 'borrowing' && (
                      <>
                        {reqItem.status === 'payment_pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handlePayment(reqItem)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-purple-glow flex items-center gap-1"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              Pay (Razorpay)
                            </button>
                            <button
                              onClick={() => handlePaymentSimulation(reqItem._id)}
                              className="bg-transparent border border-darkBorder text-gray-400 hover:text-white text-[10px] px-3 py-2 rounded-xl transition-colors"
                            >
                              Simulate Pay
                            </button>
                          </div>
                        )}

                        {reqItem.status === 'handover_pending' && (
                          <button
                            onClick={() => {
                              setActiveRequest(reqItem);
                              setShowQRScanner(true);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-purple-glow flex items-center gap-1"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            Verify Handover QR
                          </button>
                        )}

                        {reqItem.status === 'borrowed' && (
                          <button
                            onClick={() => handleInitiateReturn(reqItem._id)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all"
                          >
                            Return Item
                          </button>
                        )}

                        {reqItem.status === 'return_pending' && (
                          <button
                            onClick={() => {
                              setActiveRequest(reqItem);
                              setShowQRGenerator(true);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all"
                          >
                            Show Return QR
                          </button>
                        )}
                      </>
                    )}

                    {/* Common actions (complaint filed for dispute) */}
                    {['borrowed', 'returned'].includes(reqItem.status) && (
                      <button
                        onClick={() => {
                          setActiveRequest(reqItem);
                          setShowComplaint(true);
                        }}
                        className="text-[10px] text-red-400 hover:text-red-300 font-semibold underline text-left"
                      >
                        Report Issue
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* MODAL 1: QR CODE GENERATOR */}
      {showQRGenerator && activeRequest && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-darkCard border border-darkBorder p-6 rounded-3xl w-full max-w-sm space-y-4 text-center">
            <div className="flex justify-between items-center pb-2 border-b border-darkBorder">
              <span className="text-sm font-semibold text-white">Generate Code</span>
              <button onClick={() => setShowQRGenerator(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            
            <QRGenerator
              value={activeRequest.status === 'handover_pending' ? activeRequest.handoverCode : activeRequest.returnCode}
              label={activeRequest.status === 'handover_pending' ? 'Handover Verification QR' : 'Return Verification QR'}
            />
            
            <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
              Show this QR code or 6-character PIN to the other student to confirm the handover/return process.
            </p>
          </div>
        </div>
      )}

      {/* MODAL 2: QR CODE SCANNER */}
      {showQRScanner && activeRequest && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-sm">
            <div className="bg-darkCard border border-darkBorder p-4 rounded-t-3xl flex justify-between items-center">
              <span className="text-sm font-semibold text-white">Verification Scanner</span>
              <button onClick={() => setShowQRScanner(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <QRScanner
              onScanSuccess={activeRequest.status === 'handover_pending' ? handleVerifyHandover : handleVerifyReturn}
              label={activeRequest.status === 'handover_pending' ? 'Scan Handover QR Code' : 'Scan Return QR Code'}
            />
          </div>
        </div>
      )}

      {/* MODAL 3: DISPUTE COMPLAINT */}
      {showComplaint && activeRequest && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-darkCard border border-darkBorder p-6 rounded-3xl w-full max-w-sm space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-darkBorder">
              <span className="text-sm font-semibold text-white">File Complaint / Issue</span>
              <button onClick={() => setShowComplaint(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleComplaintSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Reason for complaint</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe the issue (e.g., late return, item damaged, not working as described)..."
                  value={complaintReason}
                  onChange={(e) => setComplaintReason(e.target.value)}
                  className="w-full bg-[#12131A] text-gray-200 px-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-xs resize-none"
                />
              </div>
              
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors"
              >
                Submit Issue & Adjust Trust Score
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Requests;
