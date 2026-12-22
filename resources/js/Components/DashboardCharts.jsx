import {
    Area,
    Bar,
    BarChart,
    CartesianGrid,
    ComposedChart,
    LabelList,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

// Tüm grafikler tek bir mavi tonla çizilir: her grafik tek bir ölçüyü gösterir,
// kimlik bilgisini renk değil eksen etiketleri taşır.
const COLORS = {
    series: '#257de0',
    seriesSoft: '#cce3fd',
    grid: '#e7e7e7',
    axis: '#c2c2c2',
    textSecondary: '#666666',
};

const axisTick = { fill: COLORS.textSecondary, fontSize: 12 };

function ChartCard({ title, subtitle, children, className = '' }) {
    return (
        <div className={`rounded-lg bg-white p-6 shadow ${className}`}>
            <h3 className="text-base font-semibold text-gray-900">{title}</h3>
            {subtitle && <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>}
            <div className="mt-4">{children}</div>
        </div>
    );
}

function EmptyState({ children }) {
    return (
        <div className="flex h-64 items-center justify-center text-sm text-gray-400">
            {children}
        </div>
    );
}

function ChartTooltip({ active, payload, label, unit, valueKey, note }) {
    if (!active || !payload?.length) return null;

    const row = payload[0].payload;
    const value = valueKey ? row[valueKey] : payload[0].value;
    const extra = note?.(row);

    return (
        <div className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-md">
            <p className="text-gray-500">{label}</p>
            <p className="font-semibold text-gray-900">
                {value} {unit}
            </p>
            {extra && <p className="mt-0.5 text-xs text-gray-400">{extra}</p>}
        </div>
    );
}

export function WeeklyOrdersChart({ data }) {
    const total = data.reduce((sum, week) => sum + week.orders, 0);

    // Tamamlanan haftalar düz çizgiyle, devam eden hafta kesik çizgiyle çizilir;
    // böylece yarım kalan hafta "sipariş düştü" gibi okunmaz.
    const lastIndex = data.length - 1;
    const chartData = data.map((week, i) => ({
        ...week,
        complete: week.isCurrentWeek ? null : week.orders,
        partial: i >= lastIndex - 1 ? week.orders : null,
    }));

    return (
        <ChartCard
            title="Haftalık Sipariş Trendi"
            subtitle={`Son ${data.length} hafta · toplam ${total} sipariş · kesik çizgi: devam eden hafta`}
            className="lg:col-span-2"
        >
            {total === 0 ? (
                <EmptyState>Son haftalarda sipariş bulunmuyor.</EmptyState>
            ) : (
                <ResponsiveContainer width="100%" height={260}>
                    <ComposedChart data={chartData} margin={{ top: 8, right: 24, bottom: 0, left: -16 }}>
                        <defs>
                            <linearGradient id="weeklyOrdersFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={COLORS.series} stopOpacity={0.25} />
                                <stop offset="100%" stopColor={COLORS.series} stopOpacity={0.02} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid stroke={COLORS.grid} vertical={false} />
                        <XAxis
                            dataKey="label"
                            tick={axisTick}
                            tickLine={false}
                            axisLine={{ stroke: COLORS.axis }}
                        />
                        <YAxis
                            allowDecimals={false}
                            tick={axisTick}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            cursor={{ stroke: COLORS.axis, strokeDasharray: '4 4' }}
                            content={
                                <ChartTooltip
                                    unit="sipariş"
                                    valueKey="orders"
                                    note={(row) => (row.isCurrentWeek ? 'Hafta devam ediyor' : null)}
                                />
                            }
                        />
                        <Area
                            type="linear"
                            dataKey="complete"
                            stroke={COLORS.series}
                            strokeWidth={2}
                            fill="url(#weeklyOrdersFill)"
                            dot={{ r: 4, fill: COLORS.series, stroke: '#fff', strokeWidth: 2 }}
                            activeDot={{ r: 6, fill: COLORS.series, stroke: '#fff', strokeWidth: 2 }}
                            isAnimationActive={false}
                        />
                        <Line
                            type="linear"
                            dataKey="partial"
                            stroke={COLORS.series}
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            dot={(props) =>
                                props.payload.isCurrentWeek ? (
                                    <circle
                                        key="current-week-dot"
                                        cx={props.cx}
                                        cy={props.cy}
                                        r={4}
                                        fill="#fff"
                                        stroke={COLORS.series}
                                        strokeWidth={2}
                                    />
                                ) : (
                                    <g key={`dot-${props.index}`} />
                                )
                            }
                            activeDot={false}
                            isAnimationActive={false}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            )}
        </ChartCard>
    );
}

function HorizontalBarChart({ data, dataKey, nameKey, unit, height }) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 0, right: 40, bottom: 0, left: 0 }}
                barCategoryGap={8}
            >
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis
                    type="category"
                    dataKey={nameKey}
                    width={150}
                    tick={axisTick}
                    tickLine={false}
                    axisLine={{ stroke: COLORS.axis }}
                />
                <Tooltip
                    cursor={{ fill: '#f3f4f6' }}
                    content={<ChartTooltip unit={unit} />}
                />
                <Bar dataKey={dataKey} fill={COLORS.series} radius={[0, 4, 4, 0]} maxBarSize={28}>
                    <LabelList
                        dataKey={dataKey}
                        position="right"
                        fill={COLORS.textSecondary}
                        fontSize={12}
                    />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}

export function StatusDistributionChart({ data }) {
    const total = data.reduce((sum, row) => sum + row.count, 0);

    return (
        <ChartCard title="Sipariş Durum Dağılımı" subtitle={`Tüm zamanlar · ${total} sipariş`}>
            {total === 0 ? (
                <EmptyState>Henüz sipariş yok.</EmptyState>
            ) : (
                <HorizontalBarChart
                    data={data}
                    dataKey="count"
                    nameKey="status"
                    unit="sipariş"
                    height={240}
                />
            )}
        </ChartCard>
    );
}

export function TopProductsChart({ data }) {
    return (
        <ChartCard title="En Çok Satan Ürünler" subtitle="Satılan adet · iptal edilenler hariç">
            {data.length === 0 ? (
                <EmptyState>Henüz satış yok.</EmptyState>
            ) : (
                <HorizontalBarChart
                    data={data}
                    dataKey="quantity"
                    nameKey="name"
                    unit="adet"
                    height={240}
                />
            )}
        </ChartCard>
    );
}
