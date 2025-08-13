import React from "react"
import type { PaginationProps } from "../types/pagination"

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  maxVisiblePages = 5,
  showFirstLast = true,
  showPrevNext = true,
  className = "",
  disabled = false
}: PaginationProps) {
  if (totalPages <= 1) {
    return null
  }

  const getVisiblePages = (): number[] => {
    const currentBlock = Math.floor((currentPage - 1) / maxVisiblePages)
    const blockStart = currentBlock * maxVisiblePages + 1
    const blockEnd = Math.min(blockStart + maxVisiblePages - 1, totalPages)

    return Array.from({ length: blockEnd - blockStart + 1 }, (_, i) => blockStart + i)
  }

  // 블록 이동 로직
  const currentBlock = Math.floor((currentPage - 1) / maxVisiblePages)
  const prevBlockLastPage = currentBlock * maxVisiblePages
  const nextBlockFirstPage = (currentBlock + 1) * maxVisiblePages + 1
  const hasPrevBlock = currentBlock > 0
  const hasNextBlock = nextBlockFirstPage <= totalPages

  const visiblePages = getVisiblePages()

  const baseButtonClass = `
    px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200
    border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 
    focus:ring-blue-500 focus:ring-offset-1 cursor-pointer
  `.trim()

  const activeButtonClass = `
    px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200
    bg-green-500 text-white border-green-500 hover:bg-green-600 cursor-pointer
    focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1
  `.trim()

  const disabledButtonClass = `
    opacity-50 cursor-not-allowed hover:bg-transparent
  `.trim()

  const handleClick = (page: number) => {
    if (!disabled && page !== currentPage && page >= 1 && page <= totalPages) {
      onPageChange(page)
    }
  }

  const handleBlockClick = (page: number) => {
    if (!disabled && page >= 1 && page <= totalPages) {
      onPageChange(page)
    }
  }

  return (
    <nav 
      className={`flex items-center justify-center space-x-1 ${className}`}
      aria-label="페이지네이션"
    >
      {showFirstLast && hasPrevBlock && (
        <button
          onClick={() => handleBlockClick(prevBlockLastPage)}
          disabled={disabled}
          className={`
            ${baseButtonClass} 
            ${disabled ? disabledButtonClass : ''}
          `}
          aria-label="이전 블록의 마지막 페이지로 이동"
        >
          ≪
        </button>
      )}

      {showPrevNext && currentPage > 1 && (
        <button
          onClick={() => handleClick(currentPage - 1)}
          disabled={disabled}
          className={`
            ${baseButtonClass} 
            ${disabled ? disabledButtonClass : ''}
          `}
          aria-label="이전 페이지로 이동"
        >
          ‹
        </button>
      )}

      {visiblePages.map((page) => (
        <button
          key={page}
          onClick={() => handleClick(page)}
          disabled={disabled}
          className={`
            ${page === currentPage ? activeButtonClass : baseButtonClass}
            ${disabled ? disabledButtonClass : ''}
          `}
          aria-label={`${page}페이지로 이동`}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </button>
      ))}

      {showPrevNext && currentPage < totalPages && (
        <button
          onClick={() => handleClick(currentPage + 1)}
          disabled={disabled}
          className={`
            ${baseButtonClass} 
            ${disabled ? disabledButtonClass : ''}
          `}
          aria-label="다음 페이지로 이동"
        >
          ›
        </button>
      )}

      {showFirstLast && hasNextBlock && (
        <button
          onClick={() => handleBlockClick(nextBlockFirstPage)}
          disabled={disabled}
          className={`
            ${baseButtonClass} 
            ${disabled ? disabledButtonClass : ''}
          `}
          aria-label="다음 블록의 첫 페이지로 이동"
        >
          ≫
        </button>
      )}
    </nav>
  )
}
