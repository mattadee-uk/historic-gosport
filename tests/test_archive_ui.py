"""Run with python -m unittest discover -s tests (Playwright and Chromium required)."""
import base64
import os
import re
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

DIST = Path(__file__).resolve().parents[1] / "dist"


class ArchiveUI(unittest.TestCase):
    def exercise(self, compact, fail_models=False):
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                executable_path=os.environ.get("CHROMIUM"),
                args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            page = browser.new_page(viewport={"width": 390 if compact else 1280, "height": 900},
                                    reduced_motion="reduce")
            # Serve only the local revision and keep external imagery offline.
            def serve(route):
                path = route.request.url.removeprefix("http://atlas.test/").split("?")[0]
                if route.request.url.startswith("http://atlas.test/"):
                    route.fulfill(path=DIST / (path or "index.html"))
                elif route.request.url.startswith("https://tile.openstreetmap.org/"):
                    png = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAGUlEQVR4nGP8//8/AymAiSTVoxpGNQwpDQBVbQMdPVIhQwAAAABJRU5ErkJggg=="
                    route.fulfill(body=base64.b64decode(png), content_type="image/png")
                else:
                    route.abort()
            page.route(re.compile(r"^https?://"), serve)
            def instrument(route):
                source = (DIST / "app.js").read_text()
                hook = "window.testMap=map;"
                if fail_models:
                    hook += """const add=map.addLayer.bind(map);
                    map.addLayer=(layer,...args)=>{
                     if(layer.id==='station-models')throw Error('simulated layer failure');
                     return add(layer,...args);
                    };"""
                source = source.replace('map.addControl(new maplibregl.NavigationControl', hook +
                                        'map.addControl(new maplibregl.NavigationControl')
                source = source.replace('mapReady=true;routeSourcesReady=true;', hook +
                                        'mapReady=true;routeSourcesReady=true;')
                route.fulfill(body=source, content_type="text/javascript")
            page.route("**/app.js*", instrument)
            page.goto("http://atlas.test/")
            page.wait_for_function("window.testMap && !document.querySelector('#basemap-panel').hidden")
            self.assertEqual(page.evaluate("testMap.type==='leaflet'"), compact)
            if not compact:
                page.wait_for_function("testMap.getLayer('historic-lines')", timeout=45000)
            selector = page.locator("#basemap-select")
            self.assertEqual(selector.locator("option").all_text_contents(),
                             ["Modern", "Victorian", "1919 OS", "1936 OS", "1945 OS"])
            camera = "() => [testMap.getCenter().lng,testMap.getCenter().lat,testMap.getZoom(),testMap.getPitch?.(),testMap.getBearing?.()]"
            if not compact:
                page.evaluate("testMap.jumpTo({center:[-1.16,50.81],zoom:14,pitch:35,bearing:21})")
            before = page.evaluate(camera)
            modern = selector.input_value()
            self.assertEqual(selector.locator("option[value*='victorian']").count(), 1)
            selector.select_option("os-sheet-141-1936")
            self.assertEqual(page.evaluate(camera), before)
            expect(page.locator("#center-sheet")).to_contain_text("16.8 m")
            expect(page.locator("#basemap-source")).to_contain_text("Western and northern")
            if compact:
                scan = page.locator("img.leaflet-image-layer[src*='gosport-1936']")
                expect(scan).to_be_visible()
                page.wait_for_function("document.querySelector('img[src*=gosport-1936]')?.naturalWidth === 3061")
                self.assertEqual(page.locator(".leaflet-tile-pane img").count(), 0)
            else:
                page.wait_for_function("testMap.getSource('archive-image-os-sheet-141-1936-0')?.image?.width === 3061")
                self.assertEqual(page.evaluate("testMap.getLayoutProperty('modern','visibility')"), "none")
            page.locator("#archive-only").click()
            for period in ["os-portsmouth-southampton-1919", "os-solent-1945", modern, "os-victorian-peninsula"]:
                selector.select_option(period)
                self.assertEqual(page.evaluate(camera), before)
            expect(page.locator("#archive-only")).to_have_text("Show Scan Only")
            page.locator("#archive-only").click()
            page.locator("#basemap-go").click()
            key = page.locator("#center-sheet")
            expect(key).to_contain_text("six-inch", ignore_case=True)
            page.locator("#bury-road-go").click()
            expect(key).to_contain_text("LXXXIII.10")
            if not compact:
                self.assertEqual(page.evaluate("testMap.getPitch()"), 62)
                self.assertEqual(page.evaluate("testMap.getLayoutProperty('bury-road-buildings','visibility')"), "visible")
            page.locator("#archive-only").click()
            if not compact:
                self.assertEqual(page.evaluate("testMap.getLayoutProperty('bury-road-buildings','visibility')"), "none")
            page.locator("#station-picker").get_by_role("button", name="Fort Brockhurst", exact=True).click()
            expect(key).to_contain_text("LXXXIII.6")
            expect(key).to_contain_text("RMS")
            expect(key.get_by_role("link")).to_have_attribute("href", re.compile("083-06"))
            expect(page.locator("#tilt-map")).to_have_attribute("aria-pressed","false")
            if compact:
                self.assertEqual(page.locator(".leaflet-tile-pane img").count(), 0)
            else:
                self.assertEqual(page.evaluate("[testMap.getPitch(),testMap.getBearing(),testMap.isMoving()]"),[0,0,False])
                self.assertEqual(page.evaluate("testMap.getLayoutProperty('modern','visibility')"),"none")
                page.evaluate("testMap.jumpTo({center:[0,51]})")
                expect(key).to_contain_text("outside scan coverage")
                page.locator("#basemap-go").click()
                expect(key).to_contain_text("six-inch", ignore_case=True)
            page.evaluate("testMap.type==='leaflet' ? testMap.flyTo({center:[-1.151,50.806],zoom:18,duration:0}) : testMap.jumpTo({center:[-1.151,50.806],zoom:18})")
            if compact:
                page.wait_for_function("Array.from(document.querySelectorAll('img.leaflet-image-layer')).some(i=>i.src.includes('victorian-detail/06/') && i.naturalWidth>0)")
            else:
                page.wait_for_function("Object.keys(testMap.getStyle().sources).some(k=>k.startsWith('archive-image-') && testMap.getSource(k)?.url?.includes('victorian-detail/06/') && testMap.getSource(k)?.image?.width>0)")
            selector.select_option(modern)
            expect(key).to_be_hidden()
            self.assertEqual(page.locator("#models-toggle").is_disabled(),fail_models)
            if compact:
                expect(page.locator(".leaflet-tile-pane img").first).to_be_attached()
            else:
                self.assertEqual(page.evaluate("testMap.getLayoutProperty('modern','visibility')"),"visible")
            browser.close()

    def test_mobile(self):
        self.exercise(True)

    def test_desktop(self):
        self.exercise(False)

    def test_failed_model_layer(self):
        self.exercise(False, True)
