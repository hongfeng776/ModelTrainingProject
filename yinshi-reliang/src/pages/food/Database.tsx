import { useState } from 'react';
import { Search, Plus, X, Edit2, Trash2 } from 'lucide-react';
import { Card, Input, Select, Tag, Modal, Form, InputNumber, Button, message, Table } from 'antd';
import { useAppStore } from '@/store';
import { FOOD_CATEGORIES, Food } from '@/types';

const { Option } = Select;

export default function FoodDatabase() {
  const { foods, addCustomFood } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [form] = Form.useForm();

  const filteredFoods = foods.filter((food) => {
    const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddCustomFood = (values: Omit<Food, 'id' | 'isCustom' | 'userId'>) => {
    addCustomFood(values);
    message.success('自定义食物添加成功');
    setAddModalVisible(false);
    form.resetFields();
  };

  const columns = [
    {
      title: '食物名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Food) => (
        <div className="flex items-center gap-3">
          <img
            src={record.image || 'https://via.placeholder.com/48'}
            alt={text}
            className="w-12 h-12 rounded-lg object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48';
            }}
          />
          <div>
            <div className="font-medium text-gray-800 flex items-center gap-2">
              {text}
              {record.isCustom && <Tag color="purple">自定义</Tag>}
            </div>
            <div className="text-sm text-gray-500">{record.category}</div>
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
      title: '每份量',
      key: 'serving',
      render: (_: any, record: Food) => (
        <span className="text-gray-500">
          {record.servingSize} {record.unit}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">食物数据库</h1>
        <Button
          type="primary"
          icon={<Plus size={18} />}
          onClick={() => setAddModalVisible(true)}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          添加自定义食物
        </Button>
      </div>

      <Card className="border-0 shadow-md">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              size="large"
              placeholder="搜索食物..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              allowClear
            />
          </div>
          <Select
            size="large"
            value={selectedCategory}
            onChange={setSelectedCategory}
            className="w-full md:w-48"
          >
            <Option value="all">全部分类</Option>
            {FOOD_CATEGORIES.map((cat) => (
              <Option key={cat} value={cat}>
                {cat}
              </Option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <Tag.CheckableTag
            checked={selectedCategory === 'all'}
            onChange={() => setSelectedCategory('all')}
            className="px-4 py-1.5 cursor-pointer"
          >
            全部
          </Tag.CheckableTag>
          {FOOD_CATEGORIES.map((cat) => (
            <Tag.CheckableTag
              key={cat}
              checked={selectedCategory === cat}
              onChange={() => setSelectedCategory(cat)}
              className="px-4 py-1.5 cursor-pointer"
            >
              {cat}
            </Tag.CheckableTag>
          ))}
        </div>

        <Table
          dataSource={filteredFoods}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10 }}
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
