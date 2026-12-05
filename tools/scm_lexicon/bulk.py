# -*- coding: utf-8 -*-
"""Bulk curated SCM / business terms (pipe tuples: list, word, pos, zh, colo, ex)."""
from ._base import E

_ROWS = """
list-logistics|air charter|名词|包机|air charter capacity; charter a flight|Charter capacity is tight during peak season.
list-logistics|all-risk coverage|名词|一切险|all-risk policy; all-risk marine insurance|All-risk coverage is required per the LC.
list-logistics|arrival notice|名词|到货通知|arrival notice from carrier; AN message|Forwarder sent the arrival notice this morning.
list-logistics|berth|名词|泊位|berth availability; waiting for berth|Vessel waited two days for berth allocation.
list-logistics|billable weight|名词|计费重量|chargeable vs billable weight|Confirm billable weight on the air waybill.
list-logistics|bonded trucking|名词|保税运输|bonded truck move; bonded transfer|Bonded trucking links the port to the FTZ.
list-logistics|break bulk|动词|拆箱分拨|break-bulk cargo; break bulk at hub|We break bulk at the regional hub.
list-logistics|bulk carrier|名词|散货船|bulk vessel; bulk shipment|Bulk carrier nomination is pending.
list-logistics|capacity crunch|名词|运力紧张|peak capacity crunch|Capacity crunch pushed rates up thirty percent.
list-logistics|cargo insurance|名词|货运保险|cargo insurance certificate|Attach cargo insurance before departure.
list-logistics|carrier manifest|名词|承运人舱单|manifest discrepancy|Manifest mismatch triggered a customs hold.
list-logistics|consignee|名词|收货人|named consignee; consignee details|Consignee must match the commercial invoice.
list-logistics|consignor|名词|发货人|consignor on AWB|Consignor of record remains the factory entity.
list-logistics|courier|名词|快递公司|express courier; courier account|Route samples via courier for speed.
list-logistics|cut-off time|名词|截关／截重时间|port cut-off; booking cut-off|Missed the cut-off time for this sailing.
list-logistics|deadhead|名词|空驶|deadhead miles; deadhead reposition|Deadhead costs are in the lane rate.
list-logistics|delivery note|名词|送货单|signed delivery note|Driver needs a signed delivery note.
list-logistics|dimensional weight|名词|体积重|dim weight factor|Cartons billed on dimensional weight.
list-logistics|drop shipment|名词|直发|drop ship to customer; drop shipment program|Enable drop shipment for e-commerce SKUs.
list-logistics|dry port|名词|陆港|dry port inland|Move boxes to the dry port near plant.
list-logistics|feeder vessel|名词|支线船|feeder service; feeder connection|Feeder vessel connects hub and mainline.
list-logistics|flight consolidation|名词|航班集拼|consolidated uplift|Use flight consolidation for samples.
list-logistics|free time|名词|免箱期|detention free time|Negotiate extra free time at POD.
list-logistics|fuel surcharge|名词|燃油附加费|BAF; FSC pass-through|Fuel surcharge rose on the trucking tariff.
list-logistics|full truckload|名词|整车运输|FTL move; full truckload rate|Book FTL instead of partial loads.
list-logistics|general cargo|名词|普货|general cargo terminal|General cargo cannot share hazmat aisle.
list-logistics|hinterland|名词|腹地|hinterland connectivity|Hinterland rail links the coastal port.
list-logistics|house airway bill|名词|分运单|HAWB; house AWB|House airway bill lists the forwarder.
list-logistics|import cargo|名词|进口货物|import cargo status|Import cargo is on customs exam hold.
list-logistics|inland haulage|名词|内陆 haul|inland haulage charge|Inland haulage is quoted separately.
list-logistics|interline|形容词|联运的|interline agreement|Interline partners cover secondary legs.
list-logistics|jit delivery|名词|准时制配送|JIT window; JIT supplier|Missed the JIT delivery window yesterday.
list-logistics|laytime|名词|装卸时间|laytime calculation|Demurrage starts after laytime expires.
list-logistics|less than truckload|名词|零担|LTL shipment; LTL quote|Ship accessories LTL to the DC.
list-logistics|liftgate|名词|尾板服务|liftgate delivery|Request liftgate for pallet drops.
list-logistics|load factor|名词|装载率|load factor on lane|Load factor affects spot air rates.
list-logistics|loose cargo|名词|散货|loose cargo handling|Loose cargo needs extra lashing.
list-logistics|main carriage|名词|主干运输|main carriage leg|Main carriage is ocean from Shanghai.
list-logistics|multimodal bill|名词|多式联运单据|multimodal transport document|Multimodal bill covers truck and rail.
list-logistics|nominated agent|名词|指定代理|carrier nominated agent|Contact the nominated agent at POD.
list-logistics|on-carriage|名词|后段运输|on-carriage to door|On-carriage includes customs clearance.
list-logistics|on-forwarding|名词|转运|on-forwarding fee|On-forwarding via hub added one day.
list-logistics|over-dimensional|形容词|超限的|OD cargo; oversize permit|Over-dimensional move needs route survey.
list-logistics|partial delivery|名词|分批交付|partial shipment allowed|Customer accepted partial delivery terms.
list-logistics|pickup window|名词|提货时间窗|pickup appointment|Confirm pickup window with the plant.
list-logistics|port of discharge|名词|卸货港|POD; port of discharge|Discharge port changed to Rotterdam.
list-logistics|port of loading|名词|装货港|POL; port of loading|POL congestion delayed loading.
list-logistics|pre-carriage|名词|前段运输|pre-carriage to port|Pre-carriage is on us under FCA.
list-logistics|project cargo|名词|工程项目货|project logistics|Project cargo needs heavy-lift gear.
list-logistics|reefer container|名词|冷藏箱|reefer plug; reefer monitoring|Reefer container must pre-cool before stuffing.
list-logistics|route optimization|名词|路径优化|optimize routes|Route optimization cut mileage eight percent.
list-logistics|sea-air|名词|海空联运|sea-air solution|Sea-air balances cost and lead time.
list-logistics|seaway bill|名词|海运单|express release B/L|Seaway bill speeds release at destination.
list-logistics|service level|名词|服务水平|service-level commitment|Define service level in the MSA.
list-logistics|shipping mark|名词|唛头|shipping marks on cartons|Shipping marks must match the packing list.
list-logistics|short shipment|名词|短装|short-shipped qty|Invoice reflects short shipment on line three.
list-logistics|slot charter|名词|包舱|block space agreement|Slot charter secures peak uplift.
list-logistics|stuffing|名词|装箱|container stuffing|Stuffing photos required for claims.
list-logistics|surcharge|名词|附加费|peak surcharge; war risk surcharge|Peak surcharge applies on this lane.
list-logistics|tail lift|名词|尾板|tail-lift delivery|Tail lift needed for sites without docks.
list-logistics|terminal handling|名词|码头操作费|THC; terminal handling charge|THC increased at the transshipment port.
list-logistics|time slot|名词|时段预约|delivery time slot|Book a time slot for urban delivery.
list-logistics|transloading|名词|换装|transload at border|Transloading at border added handling risk.
list-logistics|ULD|缩写|集装器|ULD build-up; ULD damage|ULD damage noted at outbound scan.
list-logistics|unloading|名词|卸货|unloading supervision|Unloading supervision is required onsite.
list-logistics|uptime|名词|正常运行时间|network uptime|Carrier portal uptime affects visibility.
list-logistics|vessel nomination|名词|船舶指定|nominate vessel|Vessel nomination due forty-eight hours before ETD.
list-logistics|voyage number|名词|航次|voyage No.;更改航次|Voyage number changed after schedule update.
list-warehouse|auto-store|名词|自动化立体库|AS/RS; automated storage|Auto-store raised pick density.
list-warehouse|batch number|名词|批号|batch No.; batch trace|Batch number must print on every label.
list-warehouse|carton count|名词|箱数|carton quantity; CTN count|Carton count mismatch versus ASN.
list-warehouse|cold storage|名词|冷藏仓储|cold storage fee|Cold storage rates spike in summer.
list-warehouse|cycle time|名词|周期时间|warehouse cycle time|Cycle time from receipt to dispatch improved.
list-warehouse|dock leveler|名词|月台调节板|dock equipment|Repair the dock leveler on door four.
list-warehouse|floor stacking|名词|地堆|floor stack area|Floor stacking limited to two pallets high.
list-warehouse|handling unit|名词|搬运单元|HU; handling unit ID|Scan each handling unit at pick confirm.
list-warehouse|inbound quality|名词|来料质量|IQC; inbound QC|Inbound quality rejected one lot.
list-warehouse|kitting|名词|齐套|kitting line; kit build|Kitting runs nightly for assembly.
list-warehouse|location master|名词|货位主数据|location master sync|Fix location master before WMS go-live.
list-warehouse|lot control|名词|批次管控|lot-controlled item|Lot control is mandatory for food SKUs.
list-warehouse|outer carton|名词|外箱|master carton; outer CTN|Outer carton barcode differs from inner.
list-warehouse|overpick|名词|超拣|over-pick prevention|Overpick triggered a variance alert.
list-warehouse|pallet jack|名词|托盘车|pallet truck; pallet jack|Use pallet jack only on smooth floors.
list-warehouse|pick path|名词|拣货路径|optimize pick path|Pick path redesign cut travel distance.
list-warehouse|pick-to-light|名词|灯光拣选|PTL system|Pick-to-light improved piece-pick accuracy.
list-warehouse|repack|动词|翻包；换装|repack cartons; repack for retail|Repack into retail-ready cartons onsite.
list-warehouse|returns processing|名词|退货处理|reverse logistics returns|Returns processing backs up in peak.
list-warehouse|shrink-wrap|动词|缠膜|shrink-wrap pallets|Shrink-wrap pallets before staging.
list-warehouse|staging lane|名词|待发区|staging area|Move picked orders to staging lane B.
list-warehouse|stock transfer|名词|库存调拨|STO; stock transfer order|Post stock transfer between plants today.
list-warehouse|storage fee|名词|仓储费|storage billing; daily storage fee|Storage fee accrues after free days.
list-warehouse|unit load|名词|单元载荷|unit load device|Build unit loads for automated lane.
list-warehouse|wave plan|名词|波次计划|release wave; wave planning|Wave plan starts at fourteen hundred.
list-customs|classification ruling|名词|归类裁定|ruling request; binding ruling|Seek a classification ruling for the chipset.
list-customs|commercial value|名词|完税价格|transaction value; customs value|Declare commercial value consistent with contract.
list-customs|country of origin|名词|原产国|COO; country of origin marking|Country of origin marking is mandatory on retail packs.
list-customs|customs bond|名词|海关保证金|single entry bond|Post customs bond before exam release.
list-customs|customs invoice|名词|海关发票|customs invoice format|Customs invoice must list HS and value.
list-customs|export declaration|名词|出口申报|export entry; EDI export|Export declaration filed via single window.
list-customs|free circulation|名词|自由流通|release to free circulation|Goods achieved free circulation Friday.
list-customs|import entry|名词|进口报关单|import entry number|Import entry number is on the broker portal.
list-customs|inward processing|名词|进料加工|IPR; processing relief|Inward processing relief defers duty on re-export.
list-customs|preferential tariff|名词|优惠税率|preferential rate; FTA rate|Preferential tariff needs valid COO.
list-customs|prohibited goods|名词|禁运货物|prohibited import|Shipment contains no prohibited goods.
list-customs|quota|名词|配额|tariff quota; import quota|Quota filled for this HS subheading.
list-customs|temporary export|名词|暂时出口|ATA carnet export|Temporary export for demo units only.
list-customs|warehousing entry|名词|仓储报关|bonded entry; WH entry|File warehousing entry for FTZ stock.
list-trade|advance payment|名词|预付款|advance payment guarantee|Advance payment triggers milestone one.
list-trade|at sight|短语|见票即付|payment at sight|LC requires payment at sight.
list-trade|back-to-back LC|名词|背对背信用证|back-to-back letter of credit|Back-to-back LC links trader and mill.
list-trade|bill discounting|名词|票据贴现|discount the draft|Bill discounting improved cash flow.
list-trade|clean bill|名词|清洁提单|clean on board B/L|Bank requires a clean bill of lading.
list-trade|confirming bank|名词|保兑行|confirm the LC|Confirming bank added premium this quarter.
list-trade|discrepant documents|名词|不符点单据|LC discrepancy; document rework|Discrepant documents delayed payment two weeks.
list-trade|documentary credit|名词|跟单信用证|UCP600; documentary credit terms|Documentary credit follows UCP600 rules.
list-trade|draft acceptance|名词|汇票承兑|accept the draft|Draft acceptance due on the fifteenth.
list-trade|exchange rate|名词|汇率|spot FX rate; FX conversion|Exchange rate moved before we hedged.
list-trade|forfaiting|名词|福费廷|forfait the receivable|Forfaiting unlocked cash on the export sale.
list-trade|issuing bank|名词|开证行|LC issuing bank|Issuing bank requested amended description.
list-trade|negotiating bank|名词|议付行|present documents; negotiating bank|Present documents to the negotiating bank.
list-trade|payment guarantee|名词|付款保函|bank guarantee; PG format|Payment guarantee backs the advance.
list-trade|red clause LC|名词|红条款信用证|red clause advance|Red clause LC allows pre-shipment advance.
list-trade|sight draft|名词|即期汇票|sight bill; pay at sight|They pay via sight draft under D/P.
list-trade|standby LC|名词|备用信用证|SBLC; standby letter of credit|Standby LC secures performance obligations.
list-trade|usance|名词|远期（汇票期限）|usance period; usance LC|Usance is ninety days after B/L date.
list-contract|battle of forms|名词|格式之战|last-shot doctrine|Avoid battle of forms with a master MSA.
list-contract|condition precedent|名词|先决条件|CP; conditions precedent|Funding is a condition precedent to start.
list-contract|cure period|名词|补救期|cure notice; cure period|Give thirty-day cure period for breach.
list-contract|evergreen clause|名词|自动续期条款|evergreen renewal|Evergreen clause renews unless ninety-day notice.
list-contract|hold harmless|短语|免责补偿|hold-harmless clause|Hold harmless covers third-party claims.
list-contract|joint venture|名词|合资企业|JV agreement; JV partner|JV agreement defines supply obligations.
list-contract|letter of intent|名词|意向书|LOI; non-binding LOI|LOI outlines commercial terms pending MSA.
list-contract|limitation period|名词|诉讼时效|statute of limitations|Claims face a two-year limitation period.
list-contract|material adverse change|名词|重大不利变化|MAC clause|MAC clause triggered re-pricing talks.
list-contract|non-solicitation|名词|禁止招揽条款|non-solicit of staff|Non-solicitation lasts twelve months post-term.
list-contract|order of precedence|名词|效力优先顺序|precedence clause|Order of precedence puts SOW over MSA schedules.
list-contract|severability|名词|可分割性|severability clause|Severability keeps the rest enforceable.
list-contract|specific performance|名词|实际履行|seek specific performance|Buyer may seek specific performance on exclusivity.
list-contract|waiver|名词|弃权|no waiver clause|Late payment once is not a waiver.
list-email|as discussed|短语|如我们所议|as discussed; per discussion|As discussed, please hold shipment until Monday.
list-email|awaiting your confirmation|短语|待您确认|pending your confirm|Awaiting your confirmation on the revised ETA.
list-email|by return email|短语|请回信确认|reply by return|Please approve by return email today.
list-email|copy for visibility|短语|抄送供参考|FYI copy|Copy for visibility—no action needed.
list-email|happy to clarify|短语|乐意说明|clarify any point|Happy to clarify any point on Incoterms.
list-email|if convenient|短语|如您方便|when convenient|Could you send POD if convenient?
list-email|moving you to BCC|短语|将您移至密送|move to BCC|Moving you to BCC to spare your inbox.
list-email|out of office|短语|不在办公室|OOO auto-reply|I am out of office until next Tuesday.
list-email|please cascade|短语|请向下传达|cascade internally|Please cascade the routing update to sites.
list-email|see below|短语|见下文|details below|See below for HS and invoice value.
list-email|thanks in advance|短语|先谢|thanks upfront|Thanks in advance for the quick turnaround.
list-email|will revert|短语|将再回复|revert shortly|Will revert once the broker confirms release.
list-procurement|approved manufacturer|名词|认可制造商|AML; approved mfr list|Part must come from an approved manufacturer.
list-procurement|capacity reservation|名词|产能预留|reserve capacity; slot reservation|Secure capacity reservation before NPI ramp.
list-procurement|component shortage|名词|元器件短缺|shortage on allocation|Component shortage extends lead time six weeks.
list-procurement|cost breakdown|名词|成本拆解|should-cost breakdown|Share cost breakdown for negotiation.
list-procurement|e-auction|名词|电子拍卖|reverse e-auction|Run an e-auction for packaging spend.
list-procurement|engineering change|名词|工程变更|ECN; EC before PO|Freeze POs until engineering change closes.
list-procurement|factory audit|名词|厂验|factory assessment|Factory audit scheduled for next month.
list-procurement|incoming inspection|名词|来料检验|IQC sampling|Incoming inspection uses AQL II.
list-procurement|make-or-buy|名词|自制或外购|make vs buy analysis|Make-or-buy favors outsource at this volume.
list-procurement|open book costing|名词|公开成本核算|open-book pricing|Open book costing builds trust on metals.
list-procurement|payment approval|名词|付款审批|payment release workflow|Payment approval waits on three-way match.
list-procurement|preferred supplier|名词|优选供应商|preferred status; PSP|Preferred supplier gets first right of refusal.
list-procurement|purchase commitment|名词|采购承诺|commitment letter|Purchase commitment covers Q3 forecast.
list-procurement|quality agreement|名词|质量协议|QA; supplier quality agreement|Quality agreement defines defect thresholds.
list-procurement|request for information|名词|信息征询|RFI; RFI phase|RFI precedes the formal RFQ.
list-procurement|spend under management|名词|受管支出|SUM; managed spend|Spend under management rose to seventy percent.
list-procurement|supplier diversity|名词|供应商多元化|diversity spend target|Supplier diversity is a customer requirement.
list-procurement|supplier rationalization|名词|供应商整合|rationalize the base|Supplier rationalization cut onboarding workload.
list-procurement|supply assurance|名词|供应保障|assurance plan; assurance stock|Supply assurance plan covers sole-source parts.
list-procurement|technical bid|名词|技术标|technical evaluation|Technical bid scoring is forty percent weight.
list-procurement|total cost ownership|名词|总拥有成本|TCO model; ownership cost|TCO model includes warranty returns.
list-procurement|vendor-managed inventory|名词|供应商管理库存|VMI hub; VMI agreement|VMI hub replenishes based on daily consumption.
"""


def _entries():
    out = []
    for line in _ROWS.strip().splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split("|", 5)
        if len(parts) != 6:
            continue
        lid, word, pos, zh, colo, ex = [p.strip() for p in parts]
        out.append(E(word, lid, pos, zh, colo, ex))
    return out


ENTRIES = _entries()