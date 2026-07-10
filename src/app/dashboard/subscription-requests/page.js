"use client";

import { useState } from "react";
import { Search, CheckCircle2, Clock, BadgeAlert, ArrowRight } from "lucide-react";
import { useSubscriptionRequests, useApproveSubscriptionRequest } from "@/querys/usePlatformQuery";

export default function SubscriptionRequestsPage() {
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [amount, setAmount] = useState("");

  const { data: requests, isLoading } = useSubscriptionRequests();
  const approveMutation = useApproveSubscriptionRequest();

  // Filter based on search
  const filteredRequests = (requests || []).filter((req) => 
    req.orgName?.toLowerCase().includes(search.toLowerCase()) ||
    req.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleApprove = async () => {
    if (!selectedRequest || !amount) return;
    
    try {
      await approveMutation.mutateAsync({
        id: selectedRequest.id,
        quotedAmount: amount,
      });
      alert(`Approved request for ₹${amount}. They can now pay via Razorpay.`);
      setSelectedRequest(null);
      setAmount("");
    } catch (error) {
      alert("Failed to approve request. Please try again.");
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 font-[family-name:var(--font-roboto)]">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Subscription Requests</h2>
          <p className="text-slate-500">Review new registrations and renewal requests to set pricing.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search requests..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50/80 border-b border-slate-100 font-bold">
              <tr>
                <th className="px-6 py-4">Request ID & Org</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-500">Loading requests...</td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-500">No requests found.</td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center font-bold ${req.type === 'NEW' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                          {req.orgName?.charAt(0) || 'O'}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800">{req.orgName}</div>
                          <div className="text-xs text-slate-500">{req.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {req.type === "NEW" ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border bg-blue-50 text-blue-700 border-blue-200 tracking-wider">
                          NEW ACCOUNT
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border bg-purple-50 text-purple-700 border-purple-200 tracking-wider">
                          RENEWAL
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {req.date ? new Date(req.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      {req.status === 'PENDING' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-amber-50 text-amber-700 border-amber-200">
                          <Clock className="h-3 w-3" /> Pending Review
                        </span>
                      ) : req.status === 'PAID' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-emerald-50 text-emerald-700 border-emerald-200">
                          <CheckCircle2 className="h-3 w-3" /> Paid (₹{req.quotedAmount})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-blue-50 text-blue-700 border-blue-200">
                          <CheckCircle2 className="h-3 w-3" /> Quoted (₹{req.quotedAmount})
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {req.status === 'PENDING' ? (
                        <button 
                          onClick={() => setSelectedRequest(req)}
                          className="inline-flex items-center gap-1 bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors"
                        >
                          Review <ArrowRight className="h-3 w-3" />
                        </button>
                      ) : req.status === 'PAID' ? (
                        <span className="text-emerald-600 text-xs font-medium">Payment Received</span>
                      ) : (
                        <span className="text-slate-400 text-xs font-medium">Waiting for Payment</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center gap-3 mb-1">
                <BadgeAlert className="h-6 w-6 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-800">Review Request</h3>
              </div>
              <p className="text-sm text-slate-500">Set the custom monthly pricing for this organization.</p>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Organization Details</div>
                <div className="font-semibold text-slate-800 text-lg">{selectedRequest.orgName}</div>
                <div className="text-sm text-slate-600">{selectedRequest.email}</div>
                <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border bg-slate-100 text-slate-600 border-slate-200">
                  {selectedRequest.type} REQUEST
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Set Subscription Amount (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">₹</span>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount for 1 month..."
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  This exact amount will be sent to the organization as a Razorpay checkout link valid for exactly 1 month access.
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
              <button 
                onClick={() => { setSelectedRequest(null); setAmount(""); }}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
                disabled={approveMutation.isPending}
              >
                Cancel
              </button>
              <button 
                onClick={handleApprove}
                disabled={!amount || approveMutation.isPending}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {approveMutation.isPending ? "Approving..." : "Approve & Send Payment Link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
