import { useState, useMemo, useCallback } from 'react';
import { Plus, Trash2, Database, Crown, Search } from 'lucide-react';
import { Card, Select, Tag, Modal, Form, InputNumber, Input, Button, message, Table, Popconfirm, Statistic, Row, Col } from 'antd';
import { useAppStore } from '@/store';
import { FOOD_CATEGORIES, FOOD_CATEGORY_META, Food, FoodCategory } from '@/types';
import { FoodImage, optimizeImageUrl } from '@/components/FoodImage';
import { quickFilterByInitial, fuzzySearchFoods } from '@/utils/search';

const { Option } = Select;

export default function FoodDatabase() {
  const { 
    foods, 
    addCustomFood, 
    deleteCustomFood, 
    getOfficialFoodCount, 
    getCustomFoodCount,
    officialFoods,
    customFoods 
  } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dataSource, setDataSource] = useState<'all' | 'official' | 'custom'>('all');
  const [initialFilter, setInitialFilter] = useState<string>('');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [form] = Form.useForm();

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of FOOD_CATEGORIES) {
      counts[cat] = foods.filter(f => f.category === cat).length;
    }
    return counts;
  }, [foods]);

  const handleSearch = (keyword: string) => {
    if (keyword.startsWith('category:')) {
      const category = keyword.replace('category:', '');
      setSelectedCategory(category);
      setSearchQuery('');
      setInitialFilter('');
    } else if (keyword.startsWith('initial:')) {
      const initial = keyword.replace('initial:', '');
      setInitialFilter(initial);
      setSearchQuery('');
      setSelectedCategory('all');
    } else {
      setSearchQuery(keyword);
      setInitialFilter('');
    }
  };

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setInitialFilter('');
  }, []);

  const filteredFoods = useMemo(() => {
    let results: Food[] = foods;
    
    if (selectedCategory !== 'all') {
      results = results.filter((f) => f.category === selectedCategory);
    }
    
    if (dataSource === 'official') {
      results = results.filter((f) => f.isOfficial);
    } else if (dataSource === 'custom') {
      results = results.filter((f) => f.isCustom);
    }
    
    if (searchQuery.trim()) {
      results = fuzzySearchFoods(results, searchQuery);
    }
    
    if (initialFilter && initialFilter !== '#') {
      results = quickFilterByInitial(results, initialFilter);
    }
    
    return results;
  }, [foods, searchQuery, selectedCategory, dataSource, initialFilter]);

  const handleAddCustomFood = (values: any) => {
    addCustomFood({
      name: values.name,
      category: values.category,
      calories: Number(values.calories),
      protein: Number(values.protein),
      fat: Number(values.fat),
      carbs: Number(values.carbs),
      fiber: values.fiber ? Number(values.fiber) : undefined,
      servingSize: Number(values.servingSize) || 100,
      unit: values.unit || 'g',
    });
    message.success('自定义食物添加成功');
    setAddModalVisible(false);
    form.resetFields();
  };

  const handleDeleteCustomFood = (foodId: string) => {
    deleteCustomFood(foodId);
    message.success('自定义食物已删除');
  };

  const getCategoryColor = (category: string) => {
    return FOOD_CATEGORY_META[category as FoodCategory]?.color || '#108ee9';
  };

  const columns = [
    {
      title: '食物名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Food) => (
        <div className="flex items-center gap-3">
          <FoodImage
            src={optimizeImageUrl(record.image || '', 'small')}
            alt={text}
            category={record.category}
            size="md"
          />
          <div>
            <div className="font-medium text-gray-800 flex items-center gap-2">
              {text}
              {record.isOfficial && (
                <Tag color="gold" icon={<Crown size={12} />}>官方</Tag>
              )}
              {record.isCustom && <Tag color="purple">自定义</Tag>}
            </div>
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <Tag 
                color={getCategoryColor(record.category)} 
                style={{ margin: 0 }}
              >
                {record.category}
              </Tag>
              {record.pinyin && (
                <span className="text-xs text-gray-400">{record.pinyin}</span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: '热量',
      dataIndex: 'calories',
      key: 'calories',
      render: (val: number) => <span className="font-semibold text-orange-600">{val} kcal</span>,
      sorter: (a: Food, b: Food) => a.calories - b.calories,
    },
    {
      title: '蛋白质 (g)',
      dataIndex: 'protein',
      key: 'protein',
      sorter: (a: Food, b: Food) => a.protein - b.protein,
    },
    {
      title: '脂肪 (g)',
      dataIndex: 'fat',
      key: 'fat',
      sorter: (a: Food, b: Food) => a.fat - b.fat,
    },
    {
      title: '碳水 (g)',
      dataIndex: 'carbs',
      key: 'carbs',
      sorter: (a: Food, b: Food) => a.carbs - b.carbs,
    },
    {
      title: '钙/铁 (mg)',
      key: 'minerals',
      render: (_: any, record: Food) => (
        <div className="text-sm">
          <div>钙: {record.calcium || '-'}</div>
          <div className="text-gray-400">铁: {record.iron || '-'}</div>
        </div>
      ),
    },
    {
      title: '每份量',
      key: 'serving',
      render: (_: any, record: Food) => (
        <span className="text-gray-500">
          {record.servingSize} {record.unit}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: Food) => (
        <div className="flex gap-2">
          {record.isCustom && (
            <Popconfirm
              title="确定删除这个自定义食物吗？"
              onConfirm={() => handleDeleteCustomFood(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button 
                type="text" 
                danger 
                size="small" 
                icon={<Trash2 size={14} />}
              >
                删除
              </Button>
            </Popconfirm>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Database size={28} className="text-emerald-600" />
            食物数据库
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            内置万级标准化食材数据，支持自定义添加
          </p>
        </div>
        <Button
          type="primary"
          icon={<Plus size={18} />}
          onClick={() => setAddModalVisible(true)}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          添加自定义食物
        </Button>
      </div>

      <Row gutter={16} className="mb-2">
        <Col xs={24} sm={8}>
          <Card className="border-0 shadow-md bg-gradient-to-r from-emerald-50 to-teal-50">
            <Statistic
              title="总食物数"
              value={getOfficialFoodCount() + getCustomFoodCount()}
              suffix="条"
              valueStyle={{ color: '#059669' }}
              prefix={<Database size={20} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="border-0 shadow-md bg-gradient-to-r from-amber-50 to-yellow-50">
            <Statistic
              title="官方食材"
              value={getOfficialFoodCount()}
              suffix="条"
              valueStyle={{ color: '#d97706' }}
              prefix={<Crown size={20} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="border-0 shadow-md bg-gradient-to-r from-purple-50 to-indigo-50">
            <Statistic
              title="自定义食物"
              value={getCustomFoodCount()}
              suffix="条"
              valueStyle={{ color: '#7c3aed' }}
              prefix={<Plus size={20} />}
            />
          </Card>
        </Col>
      </Row>

      <Card className="border-0 shadow-md">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input.Search
              value={searchQuery}
              onChange={handleInputChange}
              onSearch={handleSearch}
              placeholder="搜索食物名称、拼音或首字母（如dm找大米）..."
              allowClear
              enterButton
              size="large"
              className="w-full"
              prefix={<Search size={18} className="text-gray-400" />}
            />
          </div>
          <Select
            size="large"
            value={selectedCategory}
            onChange={setSelectedCategory}
            className="w-full md:w-40"
          >
            <Option value="all">全部分类</Option>
            {FOOD_CATEGORIES.map((cat) => (
              <Option key={cat} value={cat}>
                {cat} ({categoryCounts[cat]})
              </Option>
            ))}
          </Select>
          <Select
            size="large"
            value={dataSource}
            onChange={setDataSource}
            className="w-full md:w-40"
          >
            <Option value="all">全部来源</Option>
            <Option value="official">官方食材</Option>
            <Option value="custom">自定义</Option>
          </Select>
        </div>

        <div className="mb-6">
          <div className="text-xs text-gray-500 mb-2">分类筛选</div>
          <div className="flex flex-wrap gap-2">
            <Tag.CheckableTag
              checked={selectedCategory === 'all'}
              onChange={() => {
                setSelectedCategory('all');
                setInitialFilter('');
              }}
              className="px-4 py-1.5 cursor-pointer"
            >
              全部 ({foods.length})
            </Tag.CheckableTag>
            {FOOD_CATEGORIES.map((cat) => (
              <Tag.CheckableTag
                key={cat}
                checked={selectedCategory === cat}
                onChange={() => {
                  setSelectedCategory(cat);
                  setInitialFilter('');
                }}
                className="px-4 py-1.5 cursor-pointer"
                style={{
                  backgroundColor: selectedCategory === cat ? getCategoryColor(cat) + '20' : undefined,
                  borderColor: getCategoryColor(cat),
                  color: selectedCategory === cat ? getCategoryColor(cat) : undefined,
                }}
              >
                <span className="flex items-center gap-1">
                  <span style={{ color: getCategoryColor(cat) }}>
                    {FOOD_CATEGORY_META[cat]?.icon}
                  </span>
                  {cat}
                  <span className="text-gray-400">({categoryCounts[cat]})</span>
                </span>
              </Tag.CheckableTag>
            ))}
          </div>
        </div>

        {initialFilter && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <div className="text-sm text-blue-700 flex items-center justify-between">
              <span>按拼音首字母筛选: <strong>{initialFilter}</strong></span>
              <Button 
                type="text" 
                size="small" 
                onClick={() => setInitialFilter('')}
                className="text-blue-600 h-auto p-0"
              >
                清除筛选
              </Button>
            </div>
          </div>
        )}

        <div className="text-sm text-gray-500 mb-4">
          显示 {filteredFoods.length} 条结果
          {searchQuery && ` (搜索: "${searchQuery}")`}
          {selectedCategory !== 'all' && ` (分类: ${selectedCategory})`}
          {dataSource !== 'all' && ` (来源: ${dataSource === 'official' ? '官方食材' : '自定义'})`}
        </div>

        <Table
          dataSource={filteredFoods}
          columns={columns}
          rowKey="id"
          pagination={{ 
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          className="mt-4"
        />
      </Card>

      <Modal
        title="添加自定义食物"
        open={addModalVisible}
        onCancel={() => setAddModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddCustomFood}
          className="mt-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="name"
              label="食物名称"
              rules={[{ required: true, message: '请输入食物名称' }]}
              className="col-span-2"
            >
              <Input size="large" placeholder="例如：自制三明治" />
            </Form.Item>
            <Form.Item
              name="category"
              label="食物分类"
              rules={[{ required: true, message: '请选择分类' }]}
              className="col-span-1"
            >
              <Select size="large">
                {FOOD_CATEGORIES.map((cat) => (
                  <Option key={cat} value={cat}>
                    {cat}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="servingSize"
              label="每份含量"
              rules={[{ required: true, message: '请输入每份含量' }]}
              className="col-span-1"
            >
              <InputNumber size="large" min={1} className="w-full" placeholder="100" />
            </Form.Item>
            <Form.Item
              name="unit"
              label="单位"
              rules={[{ required: true, message: '请输入单位' }]}
              className="col-span-1"
            >
              <Input size="large" placeholder="g / ml" />
            </Form.Item>
            <Form.Item
              name="calories"
              label="热量 (kcal)"
              rules={[{ required: true, message: '请输入热量' }]}
              className="col-span-1"
            >
              <InputNumber size="large" min={0} className="w-full" />
            </Form.Item>
            <Form.Item
              name="protein"
              label="蛋白质 (g)"
              rules={[{ required: true, message: '请输入蛋白质含量' }]}
            >
              <InputNumber size="large" min={0} step={0.1} className="w-full" />
            </Form.Item>
            <Form.Item
              name="fat"
              label="脂肪 (g)"
              rules={[{ required: true, message: '请输入脂肪含量' }]}
            >
              <InputNumber size="large" min={0} step={0.1} className="w-full" />
            </Form.Item>
            <Form.Item
              name="carbs"
              label="碳水化合物 (g)"
              rules={[{ required: true, message: '请输入碳水含量' }]}
            >
              <InputNumber size="large" min={0} step={0.1} className="w-full" />
            </Form.Item>
            <Form.Item
              name="fiber"
              label="膳食纤维 (g)"
            >
              <InputNumber size="large" min={0} step={0.1} className="w-full" />
            </Form.Item>
          </div>
          <Form.Item className="mt-4 mb-0">
            <Button type="primary" htmlType="submit" size="large" className="w-full bg-emerald-500 hover:bg-emerald-600">
              添加食物
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
