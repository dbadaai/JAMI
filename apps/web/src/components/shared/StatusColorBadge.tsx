import React from 'react';

type ColorType = 'GREEN' | 'AMBER' | 'RED' | 'GRAY' | string;

export default function StatusColorBadge({ color }: { color: ColorType }) {
  let colorClass = 'bg-gray-100 text-gray-800 ring-gray-500/10';

  switch (color.toUpperCase()) {
    case 'GREEN':
      colorClass = 'bg-green-50 text-green-700 ring-green-600/20';
      break;
    case 'AMBER':
    case 'YELLOW':
      colorClass = 'bg-yellow-50 text-yellow-800 ring-yellow-600/20';
      break;
    case 'RED':
      colorClass = 'bg-red-50 text-red-700 ring-red-600/10';
      break;
    case 'GRAY':
      colorClass = 'bg-gray-50 text-gray-600 ring-gray-500/10';
      break;
  }

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${colorClass}`}>
      <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
        color.toUpperCase() === 'GREEN' ? 'bg-green-600' :
        color.toUpperCase() === 'AMBER' ? 'bg-yellow-600' :
        color.toUpperCase() === 'RED' ? 'bg-red-600' : 'bg-gray-500'
      }`} aria-hidden="true" />
      {color.charAt(0).toUpperCase() + color.slice(1).toLowerCase()}
    </span>
  );
}
