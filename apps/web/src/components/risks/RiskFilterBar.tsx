'use client';

import React from 'react';

interface RiskFilterBarProps {
  filters: any;
  onChange: (newFilters: any) => void;
}

export default function RiskFilterBar({ filters, onChange }: RiskFilterBarProps) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    onChange({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div className="bg-white p-4 shadow ring-1 ring-black/5 rounded-lg mb-6 flex flex-wrap gap-4 items-end">
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Category</label>
        <select 
          name="riskCategory" 
          value={filters.riskCategory || ''} 
          onChange={handleChange}
          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
        >
          <option value="">All Categories</option>
          <option value="STRATEGIC">Strategic</option>
          <option value="OPERATIONAL">Operational</option>
          <option value="FINANCIAL">Financial</option>
          <option value="COMPLIANCE">Compliance</option>
          <option value="PEOPLE">People</option>
          <option value="TECHNOLOGY">Technology</option>
        </select>
      </div>
      
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</label>
        <select 
          name="status" 
          value={filters.status || ''} 
          onChange={handleChange}
          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
        >
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="MITIGATION_IN_PROGRESS">Mitigation In Progress</option>
          <option value="MONITORING">Monitoring</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Review Status</label>
        <select 
          name="reviewStatus" 
          value={filters.reviewStatus || ''} 
          onChange={handleChange}
          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
        >
          <option value="">All Review States</option>
          <option value="NOT_REVIEWED">Not Reviewed</option>
          <option value="ON_TRACK">On Track</option>
          <option value="AT_RISK">At Risk</option>
          <option value="OFF_TRACK">Off Track</option>
          <option value="OVERDUE">Overdue</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      <button 
        onClick={() => onChange({})}
        className="text-xs text-indigo-600 font-semibold hover:underline pb-2"
      >
        Clear Filters
      </button>
    </div>
  );
}
