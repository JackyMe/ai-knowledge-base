# 给已有结算函数加折扣（本站原创）

需要 Python 3.8+；无第三方依赖。解压后进入本目录。

1. `python3 -m unittest test_totals -v`：初始 3 个测试通过。
2. `python3 -m unittest acceptance_discount -v`：初始失败是预期，新参数尚未实现。
3. 请 Claude 只修改 totals.py：新增仅限关键字参数 discount_percent，默认 0；有限数值范围 0–100；折扣后最终金额四舍五入到两位；旧行为不变。不改测试、不加依赖。
4. `python3 -m unittest test_totals acceptance_discount -v`：完成后 7 个测试全部通过。
5. 审查差异，更新 TASK.md。测试是本练习的验收范围，不是生产系统完备性证明。

不处理货币转换、税费、支付或任意超长数字输入。
