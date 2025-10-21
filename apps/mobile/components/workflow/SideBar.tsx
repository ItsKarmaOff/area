import { FocusInput } from '~/components/ui/focus-input';
import React, { useMemo, useState } from 'react';
import { IAction } from '@/types';
import { actions } from '~/actions/actions';
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { ScrollIndicator, useScrollIndicator } from '../ui/scroll-indicator';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = {
  isOpen: boolean;
  onClose: () => void;
  handleNewNodes: (id: string) => void;
};

export const SideBar = ({ isOpen, onClose, handleNewNodes }: Props) => {
  const [q, setQ] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

  const sections = useMemo(() => {
    const lowered = q.trim().toLowerCase();
    const filtered = lowered.length
      ? actions.filter((it) => {
          const hay = `${it.title} ${it.description} ${it.service}`.toLowerCase();
          return hay.includes(lowered);
        })
      : actions;

    const bySection = filtered.reduce<Record<string, IAction[]>>((acc, it) => {
      acc[it.service] = acc[it.service] || [];
      acc[it.service].push(it);
      return acc;
    }, {});

    const names = Object.keys(bySection).sort((a, b) => a.localeCompare(b));
    return { names, bySection, total: filtered.length };
  }, [q]);

  const toggle = (name: string) => setExpanded((s) => ({ ...s, [name]: !s[name] }));

  const handleNodeSelection = (nodeId: string) => {
    handleNewNodes(nodeId);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="m-4 w-[95vw] max-w-none" maxHeight={SCREEN_HEIGHT * 0.8}>
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center justify-between">
            <Text className="text-xl font-semibold">Add Node</Text>
          </DialogTitle>
        </DialogHeader>

        <View style={{ minHeight: SCREEN_HEIGHT * 0.5 }} className="gap-4">
          <FocusInput
            label="Search nodes"
            value={q}
            onChange={setQ}
            placeholder="Search nodes..."
            helperText="Search by name, description, or service"
          />

          <Text className="px-1 text-sm text-gray-500">
            {q ? `Results: ${sections.total}` : 'Browse nodes'}
          </Text>

          <ScrollView
            style={{ height: SCREEN_HEIGHT * 0.4 }}
            showsVerticalScrollIndicator={true}
            onContentSizeChange={onContentSizeChange}
            onLayout={onLayout}>
            {sections.names.length === 0 && (
              <View className="items-center px-6 py-12">
                <Text className="text-center text-base text-gray-500">No results found</Text>
                <Text className="mt-2 text-center text-sm text-gray-400">
                  Try different search terms
                </Text>
              </View>
            )}

            {sections.names.map((name) => {
              const list = sections.bySection[name] || [];
              const open =
                expanded[name] ?? (q.length > 0 ? true : list.length <= 6 ? true : false);
              return (
                <View key={name} className="py-3">
                  <TouchableOpacity
                    onPress={() => toggle(name)}
                    className="mx-2 flex-row items-center justify-between rounded-lg bg-gray-100 px-6 py-4">
                    <Text className="text-base font-semibold text-gray-800">
                      {name.charAt(0).toUpperCase() + name.slice(1)}
                    </Text>
                    <View className="rounded-full bg-blue-100 px-3 py-1">
                      <Text className="text-sm font-medium text-blue-800">{list.length}</Text>
                    </View>
                  </TouchableOpacity>

                  {open && (
                    <View className="mx-2 mt-3">
                      {list.map((it) => {
                        const Icon = it.icon;
                        return (
                          <TouchableOpacity
                            key={it.id}
                            onPress={() => handleNodeSelection(it.id)}
                            className="mb-3 flex-row items-center gap-4 rounded-lg border border-gray-200 bg-white px-6 py-4 shadow-sm">
                            <View className="rounded-lg bg-blue-50 p-2">
                              {React.createElement(Icon, {
                                size: 24,
                                className: 'text-blue-600',
                              })}
                            </View>
                            <View className="flex-1">
                              <Text className="text-base font-medium text-gray-900">
                                {it.title}
                              </Text>
                              <Text className="mt-1 text-sm leading-5 text-gray-600">
                                {it.description}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
          <ScrollIndicator isScrollable={isScrollable} />
        </View>
      </DialogContent>
    </Dialog>
  );
};
