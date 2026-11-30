import React, { useMemo } from 'react'
import { Text, YStack } from 'tamagui'
import { WebView } from 'react-native-webview'

import { useWalletter } from '../../context/WalletterContext'

// Sankey diagram (Earning -> references / Saving) rendered with echarts inside a WebView,
// same dataset as the original Sankey.js widget
export default function Sankey({ fullscreen = false }: { fullscreen?: boolean }) {
  const { AllTransactions } = useWalletter()

  const option = useMemo(() => {
    const grouped: Record<string, number> = { Earning: 0, Saving: 0 }
    AllTransactions.forEach((s) => {
      if (isNaN(grouped[s.Reference])) grouped[s.Reference] = 0
      grouped[s.Reference] += s.IsOutcome ? -parseFloat(String(s.Amount)) : parseFloat(String(s.Amount))
    })

    const data = Object.keys(grouped).map((s) => ({ name: s }))

    // incomes: reference -> Earning
    let links = Object.keys(grouped)
      .filter((s) => grouped[s] > 0)
      .map((s) => ({ source: s, target: 'Earning', value: Math.abs(grouped[s]) }))
    // outcomes: Earning -> reference
    links = [
      ...links,
      ...Object.keys(grouped)
        .filter((s) => grouped[s] < 0)
        .map((s) => ({ source: 'Earning', target: s, value: Math.abs(grouped[s]) })),
    ]
    // saving: what was earned but not spent
    const sumIncome = Object.keys(grouped)
      .filter((s) => grouped[s] > 0)
      .reduce((prev, s) => prev + grouped[s], 0)
    const sumOutcome = Math.abs(
      Object.keys(grouped)
        .filter((s) => grouped[s] < 0)
        .reduce((prev, s) => prev + grouped[s], 0)
    )
    links.push({ source: 'Earning', target: 'Saving', value: Math.abs(sumIncome - sumOutcome) })

    return {
      tooltip: { trigger: 'item', triggerOn: 'mousemove' },
      animation: false,
      series: {
        type: 'sankey',
        layout: 'none',
        emphasis: { focus: 'adjacency' },
        lineStyle: { color: 'source', curveness: 0.5 },
        data,
        links,
      },
    }
  }, [AllTransactions])

  if (!fullscreen) {
    return (
      <Text textAlign="center" color="$colorPress">
        Available only on fullscreen mode, click above
      </Text>
    )
  }

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <script src="https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js"></script>
  <style>html,body{margin:0;padding:0;height:100%;background:#fff;}#chart{width:100vw;height:100vh;}</style>
</head>
<body>
  <div id="chart"></div>
  <script>
    var chart = echarts.init(document.getElementById('chart'));
    chart.setOption(${JSON.stringify(option)});
    window.addEventListener('resize', function () { chart.resize(); });
  </script>
</body>
</html>`

  return (
    <YStack height={460} borderRadius="$4" overflow="hidden">
      <WebView originWhitelist={['*']} source={{ html }} style={{ flex: 1 }} />
    </YStack>
  )
}
