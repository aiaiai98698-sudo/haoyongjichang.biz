import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import Layout from './Layout.vue';
import './style.css';

import EvidenceBadge from './components/EvidenceBadge.vue';
import AffiliateCta from './components/AffiliateCta.vue';
import PackageTable from './components/PackageTable.vue';
import PerformanceMonitoringReport from './components/PerformanceMonitoringReport.vue';
import ServiceAvailabilityMatrix from './components/ServiceAvailabilityMatrix.vue';
import NetworkPathObservatory from './components/NetworkPathObservatory.vue';
import InfrastructureServiceSnapshot from './components/InfrastructureServiceSnapshot.vue';
import AirportSelectorTool from './components/AirportSelectorTool.vue';
import PackageCostCalculator from './components/PackageCostCalculator.vue';
import AirportComparatorTool from './components/AirportComparatorTool.vue';
import NetworkPerformanceExplorer from './components/NetworkPerformanceExplorer.vue';
import ClientCompatibilityFinder from './components/ClientCompatibilityFinder.vue';
import BrandHistoryLookup from './components/BrandHistoryLookup.vue';
import BrandDirectory from './components/BrandDirectory.vue';
import PagefindSearch from './components/PagefindSearch.vue';
import HomeEditorial from './components/HomeEditorial.vue';

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('HomeEditorial', HomeEditorial);
    app.component('EvidenceBadge', EvidenceBadge);
    app.component('AffiliateCta', AffiliateCta);
    app.component('PackageTable', PackageTable);
    app.component('PerformanceMonitoringReport', PerformanceMonitoringReport);
    app.component('ServiceAvailabilityMatrix', ServiceAvailabilityMatrix);
    app.component('NetworkPathObservatory', NetworkPathObservatory);
    app.component('InfrastructureServiceSnapshot', InfrastructureServiceSnapshot);
    app.component('AirportSelectorTool', AirportSelectorTool);
    app.component('PackageCostCalculator', PackageCostCalculator);
    app.component('AirportComparatorTool', AirportComparatorTool);
    app.component('NetworkPerformanceExplorer', NetworkPerformanceExplorer);
    app.component('ClientCompatibilityFinder', ClientCompatibilityFinder);
    app.component('BrandHistoryLookup', BrandHistoryLookup);
    app.component('BrandDirectory', BrandDirectory);
    app.component('PagefindSearch', PagefindSearch);
  },
} satisfies Theme;
