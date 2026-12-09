'use client'

import React, { useMemo, useState } from 'react'
import { useField, FieldLabel, FieldDescription } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'
import {
  ICON_CATEGORY_LABELS,
  ICON_REGISTRY,
  getIconDefinition,
  type IconCategory,
} from '@/lib/icons/registry'
import { AppIcon } from '@/components/Icons/AppIcon'

type CategoryTab = 'all' | IconCategory

/**
 * Visual, searchable, category-tabbed Icon Picker for Payload CMS Admin.
 * Editors see the actual rendered SVG icon right inside the CMS—no memorizing names!
 */
export const IconPickerField: React.FC<TextFieldClientProps> = ({ field, path }) => {
  const { value, setValue } = useField<string>({ path })
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')

  const defaultCategory = (field.admin?.custom?.defaultCategory as CategoryTab | undefined) || 'all'
  const [activeTab, setActiveTab] = useState<CategoryTab>(defaultCategory)

  const selectedDef = useMemo(() => getIconDefinition(value), [value])

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ICON_REGISTRY.filter((icon) => {
      if (activeTab !== 'all' && icon.category !== activeTab) return false
      if (!q) return true
      return (
        icon.label.toLowerCase().includes(q) ||
        icon.name.toLowerCase().includes(q) ||
        icon.keywords.some((kw) => kw.toLowerCase().includes(q))
      )
    })
  }, [activeTab, search])

  const tabs: { id: CategoryTab; label: string }[] = [
    { id: 'all', label: `All (${ICON_REGISTRY.length})` },
    {
      id: 'charity',
      label: `${ICON_CATEGORY_LABELS.charity} (${ICON_REGISTRY.filter((i) => i.category === 'charity').length})`,
    },
    {
      id: 'web',
      label: `${ICON_CATEGORY_LABELS.web} (${ICON_REGISTRY.filter((i) => i.category === 'web').length})`,
    },
    {
      id: 'social',
      label: `${ICON_CATEGORY_LABELS.social} (${ICON_REGISTRY.filter((i) => i.category === 'social').length})`,
    },
  ]

  return (
    <div className="field-type text" style={{ marginBottom: '16px' }}>
      <FieldLabel
        htmlFor={`field-${path.replace(/\./g, '__')}`}
        label={field.label || 'Icon'}
        required={field.required}
      />

      {/* Live Selected Preview Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '10px 14px',
          borderRadius: '8px',
          border: '1px solid var(--theme-elevation-200)',
          background: 'var(--theme-input-bg)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: selectedDef ? 'rgba(162, 0, 25, 0.12)' : 'var(--theme-elevation-100)',
              color: selectedDef ? '#A20019' : 'var(--theme-elevation-500)',
              flexShrink: 0,
            }}
          >
            {selectedDef ? (
              <AppIcon name={selectedDef.name} size={22} />
            ) : (
              <span style={{ fontSize: '12px', opacity: 0.6 }}>—</span>
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: '13.5px' }}>
              {selectedDef ? selectedDef.label : 'No icon selected'}
            </div>
            <div style={{ fontSize: '11.5px', opacity: 0.65 }}>
              {selectedDef
                ? `${ICON_CATEGORY_LABELS[selectedDef.category]} · ${selectedDef.name}`
                : 'Click "Choose Icon" to browse charity, web & social icons'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {value && !field.required && (
            <button
              type="button"
              onClick={() => setValue('')}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                border: '1px solid var(--theme-elevation-200)',
                background: 'transparent',
                color: 'var(--theme-text)',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            style={{
              padding: '7px 14px',
              borderRadius: '6px',
              border: 'none',
              background: '#A20019',
              color: '#FFFFFF',
              cursor: 'pointer',
              fontSize: '12.5px',
              fontWeight: 600,
            }}
          >
            {isOpen ? 'Hide Picker' : value ? 'Change Icon' : 'Choose Icon'}
          </button>
        </div>
      </div>

      {/* Expandable Visual Icon Grid */}
      {isOpen && (
        <div
          style={{
            marginTop: '10px',
            padding: '14px',
            borderRadius: '10px',
            border: '1px solid var(--theme-elevation-200)',
            background: 'var(--theme-elevation-50)',
          }}
        >
          {/* Search Input */}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search icons (e.g. wheelchair, water, school, widows, whatsapp, donate)..."
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '6px',
              border: '1px solid var(--theme-elevation-250)',
              background: 'var(--theme-input-bg)',
              color: 'var(--theme-text)',
              fontSize: '13px',
              marginBottom: '10px',
            }}
          />

          {/* Category Filter Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
            {tabs.map((tab) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: '999px',
                    border: active ? '1px solid #A20019' : '1px solid var(--theme-elevation-200)',
                    background: active ? '#A20019' : 'var(--theme-input-bg)',
                    color: active ? '#FFFFFF' : 'var(--theme-text)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Visual Grid */}
          {filteredIcons.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', fontSize: '13px', opacity: 0.7 }}>
              No icons match &ldquo;{search}&rdquo;. Try another keyword.
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
                gap: '8px',
                maxHeight: '280px',
                overflowY: 'auto',
                paddingRight: '4px',
              }}
            >
              {filteredIcons.map((icon) => {
                const isSelected = value === icon.name
                return (
                  <button
                    key={icon.name}
                    type="button"
                    onClick={() => {
                      setValue(icon.name)
                      setIsOpen(false)
                    }}
                    title={`${icon.label} (${icon.name})`}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '10px 6px',
                      borderRadius: '8px',
                      border: isSelected
                        ? '2px solid #A20019'
                        : '1px solid var(--theme-elevation-150)',
                      background: isSelected ? 'rgba(162, 0, 25, 0.1)' : 'var(--theme-input-bg)',
                      color: isSelected ? '#A20019' : 'var(--theme-text)',
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    <AppIcon name={icon.name} size={22} />
                    <span
                      style={{
                        fontSize: '11px',
                        lineHeight: 1.25,
                        fontWeight: isSelected ? 700 : 500,
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {icon.label}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {field.admin?.description && (
        <FieldDescription description={field.admin.description} path={path} />
      )}
    </div>
  )
}

export default IconPickerField
